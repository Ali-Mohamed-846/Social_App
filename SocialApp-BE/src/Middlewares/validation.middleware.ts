import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { BadRequestException } from "../common/Utils/Errors/exception.error.js";

export const validation = (schema: ZodType) => {
    return (req: Request, res: Response, next: NextFunction) => {

        const validationResult = schema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params
        });

        if (!validationResult.success) {
            throw new BadRequestException(
                "Validation Error",
                validationResult.error.issues
            );
        }

        (req as any).validate = validationResult.data;

        next();
    };
};