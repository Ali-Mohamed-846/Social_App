
import type { NextFunction, Request, Response } from "express";
import TokenService from "../common/Services/token.service.js";
import { tokenTypeEnum } from "../common/Types/enum.js";
import type { IAuthRequest } from "../common/Types/interfaces.types.js";
import { BadRequestException } from "../common/Utils/Errors/exception.error.js";

const tokenService = new TokenService();

export const decodeRefreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const refreshToken = req.headers.refreshtoken as string;

    if (!refreshToken) {
        throw new BadRequestException("Refresh token is required");
    }

    const result = await tokenService.decodeToken({
        token: refreshToken,
        tokentype: tokenTypeEnum.REFRESH_TOKEN
    });

    (req as IAuthRequest).refreshTokenData = result.tokenData;

    next();
};