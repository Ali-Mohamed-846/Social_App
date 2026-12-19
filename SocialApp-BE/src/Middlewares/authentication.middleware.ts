
import type { Request,Response, NextFunction } from "express";
import UserRepository from "../DB/Repositories/user.repository.js";
import { BadRequestException } from "../common/Utils/Errors/exception.error.js";
import TokenService from "../common/Services/token.service.js";
import { tokenTypeEnum } from "../common/Types/enum.js";
import type { IAuthRequest } from "../common/Types/interfaces.types.js";

const userRepo = new UserRepository();
const tokenService = new TokenService();

export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {

    const authorization = req.headers.authorization;

    if (!authorization) {
        throw new BadRequestException("Authorization header is missing");
    }

    const [prefix, token] = authorization.split(" ");

    if (prefix !== "Bearer" || !token) {
        throw new BadRequestException(
            "Invalid authorization header format",
            null,
            "UNAUTHORIZED"
        );
    }

    const { user, tokenData } = await tokenService.decodeToken({
        token,
        tokentype: tokenTypeEnum.ACCESS_TOKEN
    });

    
     const authReq = req as IAuthRequest;
         authReq.authUser = user;
    authReq.accessTokenData = tokenData;

    next();
};
