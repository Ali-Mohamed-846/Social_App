import type{ NextFunction, Request, Response } from "express"
import HttpError from "../common/Utils/Errors/app.error.js"

const globalErrorHandler = (err: HttpError, req: Request, res: Response, next: NextFunction) => {
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error',
    errorDetais: err
  })
}

export default globalErrorHandler