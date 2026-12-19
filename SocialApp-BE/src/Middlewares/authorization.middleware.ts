import type { Request, Response, NextFunction } from "express";
import { UNauthorizedException } from "../common/Utils/Errors/exception.error.js";
import type { IAuthRequest } from "../common/Types/interfaces.types.js";

export const authorize = (allowedRoles: string[]) => {
    return (req: IAuthRequest, res: Response, next: NextFunction) => {

        const loggedInUserRole = req.authUser.role;

        if (!allowedRoles.includes(loggedInUserRole)) {
            throw new UNauthorizedException(
                "User is not authorized to access this resource",
                null,
                "FORBIDDEN"
            );
        }

        next();
    };
};