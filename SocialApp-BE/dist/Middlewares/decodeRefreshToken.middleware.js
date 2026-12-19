import TokenService from "../common/Services/token.service.js";
import { tokenTypeEnum } from "../common/Types/enum.js";
import { BadRequestException } from "../common/Utils/Errors/exception.error.js";
const tokenService = new TokenService();
export const decodeRefreshToken = async (req, res, next) => {
    const refreshToken = req.headers.refreshtoken;
    if (!refreshToken) {
        throw new BadRequestException("Refresh token is required");
    }
    const result = await tokenService.decodeToken({
        token: refreshToken,
        tokentype: tokenTypeEnum.REFRESH_TOKEN
    });
    req.refreshTokenData = result.tokenData;
    next();
};
