import { eventEmitter } from "../../common/Services/email.services.js";
import RedisService from "../../common/Services/redis.services.js";
import SecurityService from "../../common/Services/security.service.js";
import TokenService from "../../common/Services/token.service.js";
import { BadRequestException, ConflictException, NotFoundException } from "../../common/Utils/Errors/exception.error.js";
import envConfig from "../../config/env.config.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import crypto from "crypto";
import { providersEnum, tokenTypeEnum } from "../../common/Types/enum.js";
import { OAuth2Client } from "google-auth-library";
const userEnvConfig = envConfig.jwt.user;
class AuthenticationService {
    userRepo = new UserRepository();
    securityService = new SecurityService();
    redisService = new RedisService();
    tokenService = new TokenService();
    healthCheck() {
        return { message: 'Authentication service is healthy' };
    }
    async handleSendingVerificationOtp({ email, subject, purpose }) {
        // Send email for user
        const otp = crypto.randomInt(100000, 1000000).toString();
        const hashedOtp = await this.securityService.hash(otp);
        eventEmitter.emit("sendMailEvent", {
            to: email,
            subject: subject,
            html: `
      <h1>This is your Verification OTP</h1>
      <h2> ${otp}</h2>
      <h3>This otp valid for 5 minutes</h3>`,
        });
        this.redisService.set({
            key: `Email_Verification:${purpose}:${email}`,
            value: hashedOtp,
            options: { EX: 300 },
        });
    }
    async signUp(body) {
        const { email, password, firstName, lastName, age, phoneNumber, gender } = body;
        const isEmailExist = await this.userRepo.findOneDocument({ email });
        if (isEmailExist) {
            throw new ConflictException("Email already exists", {}, "EMAIL_EXISTS");
        }
        let encryptedPhone;
        await this.handleSendingVerificationOtp({ email, subject: "Email Verification", purpose: "register" });
        return this.userRepo.createDocument({
            firstName,
            lastName,
            email,
            password,
            gender,
            age,
            phoneNumber: phoneNumber ?? ''
        });
    }
    buildTokens(user) {
        const payload = {
            _id: user._id,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName
        };
        const accessToken = this.tokenService.generateToken({
            payload,
            secret: userEnvConfig.access_token_secret,
            options: { expiresIn: userEnvConfig.access_token_expires_in, jwtid: crypto.randomUUID() },
        });
        const refreshToken = this.tokenService.generateToken({
            payload,
            secret: userEnvConfig.refresh_token_secret,
            options: { expiresIn: userEnvConfig.refresh_token_expires_in, jwtid: crypto.randomUUID() },
        });
        return { accessToken, refreshToken };
    }
    async login(body) {
        const { email, password } = body;
        const isEmailExist = await this.userRepo.findOneDocument({ email });
        if (!isEmailExist) {
            throw new BadRequestException("Invalid email or password", null, "UNAuthorized");
        }
        const isPasswordMatched = await this.securityService.compareTwoHashes(isEmailExist.password, password);
        if (!isPasswordMatched) {
            throw new BadRequestException("Invalid email or password", null, "UNAuthorized");
        }
        return this.buildTokens(isEmailExist);
    }
    confirmEmail = async (email, otp) => {
        if (!email || !otp) {
            throw new BadRequestException("Email and OTP are required");
        }
        const hashedOtp = await this.redisService.get(`Email_Verification:register:${email}`);
        if (!hashedOtp) {
            throw new BadRequestException("Invalid email or your otp is expired", null, 'OTP_EXPIRATION');
        }
        const isValidOtp = await this.securityService.compareTwoHashes(hashedOtp, otp.toString());
        if (!isValidOtp) {
            throw new BadRequestException("Invalid otp", null, 'OTP_INVALID');
        }
        await this.userRepo.findOneAndUpdateDocument({ email }, { isEmailVerified: true });
        await this.redisService.del(`Email_Verification:register:${email}`);
    };
    resendEmailVerification = async (email) => {
        if (!email) {
            throw new BadRequestException("Email is required");
        }
        const user = await this.userRepo.findOneDocument({ email });
        if (!user) {
            throw new NotFoundException("User not found");
        }
        if (user.isEmailVerified) {
            throw new BadRequestException("Email is already verified");
        }
        await this.handleSendingVerificationOtp({ email: user.email, subject: "Email Verification", purpose: "register" });
    };
    refreshToken = async (user) => {
        const accessToken = this.tokenService.generateToken({
            payload: {
                _id: user._id,
                email: user.email,
                role: user.role
            },
            secret: userEnvConfig.access_token_secret,
            options: {
                expiresIn: userEnvConfig.access_token_expires_in,
                jwtid: crypto.randomUUID()
            }
        });
        return { accessToken };
    };
    forgotPassword = async (email) => {
        if (!email) {
            throw new BadRequestException("Email is required");
        }
        const user = await this.userRepo.findOneDocument({
            email,
            provider: providersEnum.SYSTEM
        });
        if (!user) {
            throw new BadRequestException("If the account exists otp will be sent");
        }
        await this.handleSendingVerificationOtp({
            email: user.email,
            subject: "Password Reset",
            purpose: "forgotpassword"
        });
    };
    resetPassword = async ({ email, otp, newpassword }) => {
        if (!email || !otp || !newpassword) {
            throw new BadRequestException("Email, OTP and new password are required");
        }
        const hashedOtp = await this.redisService.get(`Email_Verification:forgotpassword:${email}`);
        if (!hashedOtp) {
            throw new BadRequestException("Invalid email or your otp is expired", null, 'OTP_EXPIRATION');
        }
        const isValidOtp = await this.securityService.compareTwoHashes(hashedOtp, otp.toString());
        if (!isValidOtp) {
            throw new BadRequestException("Invalid OTP", null, "OTP_INVALID");
        }
        const user = await this.userRepo.findOneDocument({
            email,
            provider: providersEnum.SYSTEM
        });
        if (!user) {
            throw new NotFoundException("User not found");
        }
        const hashedPassword = await this.securityService.hash(newpassword);
        await this.userRepo.findOneAndUpdateDocument({ email, provider: providersEnum.SYSTEM }, { password: hashedPassword });
        await this.redisService.del(`Email_Verification:forgotpassword:${email}`);
    };
    verifyIdToken = async (token) => {
        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: envConfig.GCP.client_id
        });
        const payload = ticket.getPayload();
        return payload;
    };
    updateOrCreateUser = async (user, googleTokenPayload) => {
        const { sub, email, given_name, family_name } = googleTokenPayload;
        if (user) {
            const updatedUser = await this.userRepo.updateDocument(user._id, {
                googleSub: sub,
                email,
                firstName: given_name,
                lastName: family_name
            });
            if (!updatedUser) {
                throw new NotFoundException("User not found");
            }
            return updatedUser;
        }
        const hashedPassword = await this.securityService.hash(crypto.randomBytes(12).toString("hex"));
        return await this.userRepo.createDocument({
            googleSub: sub,
            firstName: given_name,
            lastName: family_name,
            provider: providersEnum.GOOGLE,
            email: email,
            password: hashedPassword
        });
    };
    googleRegister = async (token) => {
        const googleTokenPayload = await this.verifyIdToken(token);
        if (!googleTokenPayload || !googleTokenPayload.email_verified) {
            throw new BadRequestException("Not Verified User Email", null, "GOOGLE_EMAIL_NOT_VERIFIED");
        }
        const user = await this.userRepo.findOneDocument({
            googleSub: googleTokenPayload.sub,
            provider: providersEnum.GOOGLE
        });
        const handledUser = await this.updateOrCreateUser(user, googleTokenPayload);
        return this.buildTokens(handledUser);
    };
    googleLogin = async (idToken) => {
        const googleTokenPayload = await this.verifyIdToken(idToken);
        if (!googleTokenPayload || !googleTokenPayload.email_verified) {
            throw new BadRequestException("Not verified user email", null, "GOOGLE_EMAIL_NOT_VERIFIED");
        }
        const user = await this.userRepo.findOneDocument({
            googleSub: googleTokenPayload.sub,
            provider: providersEnum.GOOGLE
        });
        if (!user) {
            throw new BadRequestException("User not found", null, "USER_NOT_FOUND");
        }
        return this.buildTokens(user);
    };
    logout = async (accessTokenData, refreshTokenData) => {
        const accessTTL = this.redisService.calculateTTL(accessTokenData.exp);
        const refreshTTL = this.redisService.calculateTTL(refreshTokenData.exp);
        await Promise.all([
            this.redisService.set({
                key: `bl_${tokenTypeEnum.ACCESS_TOKEN}_${accessTokenData.jti}`,
                value: "true",
                options: { EX: accessTTL }
            }),
            this.redisService.set({
                key: `bl_${tokenTypeEnum.REFRESH_TOKEN}_${refreshTokenData.jti}`,
                value: "true",
                options: { EX: refreshTTL }
            })
        ]);
        return { accessTTL, refreshTTL };
    };
}
export default new AuthenticationService();
