import {Router, type Request} from 'express'
import { responseFormatter } from '../../Middlewares/response-formatter.middleware.js';
import type { IAuthRequest, ILogin, IResetPassword, ISignup } from "../../common/Types/interfaces.types.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import { login, resetPassword, signup} from "./auth.validation.js";
import authService from '../Auth/auth.service.js';
import { decodeRefreshToken } from '../../Middlewares/decodeRefreshToken.middleware.js';
import { authenticate } from '../../Middlewares/authentication.middleware.js';
import { BadRequestException } from '../../common/Utils/Errors/exception.error.js';


const authController = Router();

authController.post("/register", validation(signup), responseFormatter(async (req: IAuthRequest) => {
  const body = req.validate!.body as ISignup
    const result = await authService.signUp(body);

    return {
        message: "User created successfully, please verify your email",
        statusCode: 201,
        data: { _id: result?._id, email: result?.email }
    };
}));

authController.post("/login", validation(login), responseFormatter(async (req: IAuthRequest) => {
    const result = await authService.login(req.validate!.body as ILogin);

    return {
        message: "User logged in successfully",
        statusCode: 200,
        data: result
    };
}));

authController.post("/confirm-email", responseFormatter(async (req: IAuthRequest) => {
    const { email, otp } = req.body;

    await authService.confirmEmail(email, Number(otp));

    return {
        message: "Email verified successfully",
        statusCode: 200
    };
}));

authController.post("/resend-verification", responseFormatter(async (req: IAuthRequest) => {
    await authService.resendEmailVerification(req.body.email);

    return {
        message: "Verification OTP sent successfully",
        statusCode: 200
    };
}));


authController.post(
    "/refresh-token",
    decodeRefreshToken,
    responseFormatter(async (req: IAuthRequest) => {

        const result = await authService.refreshToken(req.authUser!);

        return {
            message: "Token refreshed successfully",
            statusCode: 200,
            data: result
        };
    })
);

authController.post("/forgot-password", responseFormatter(async (req: IAuthRequest) => {
    await authService.forgotPassword(req.body.email);

    return {
        message: "If the account exists, an OTP will be sent",
        statusCode: 200
    };
}));

authController.patch("/reset-password", validation(resetPassword), responseFormatter(async (req: IAuthRequest) => {
    const { email, otp, newPassword } = req.validate!.body as IResetPassword;

    await authService.resetPassword({email,otp, newpassword: newPassword} as any);
    return {
        message: "Password reset successfully",
        statusCode: 200
    };
}));

authController.post("/google-register", responseFormatter(async (req: IAuthRequest) => {
    const result = await authService.googleRegister(req.body.idToken);

    return {
        message: "User Registered successfully",
        statusCode: 201,
        data: result
    };
}));

authController.post("/google-login", responseFormatter(async (req: IAuthRequest) => {
    const result = await authService.googleLogin(req.body.idToken);

    return {
        message: "User Logged in successfully",
        statusCode: 200,
        data: result
    };
}));


authController.post( "/logout", authenticate, decodeRefreshToken,responseFormatter(async (req: IAuthRequest) => {

        const result = await authService.logout( req.accessTokenData, req.refreshTokenData);

        return {
           message: "Logged out successfully",
            statusCode: 200,
            data: result
        };
    })
);
export default authController;