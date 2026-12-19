import HttpAppError from "./app.error.js"


export class BadRequestException extends HttpAppError {
    constructor(
        message:string = "bad request",
        data:object | null = {},
        code:string = "BAD_REQUEST"
    ) {
        super(message, 400, data, code)
    }
}


export class NotFoundException extends HttpAppError {
    constructor(
        message:string = "not found",
        data:object | null = {},
        code:string = "NOT_FOUND"
    ) {
        super(message, 404, data, code)
    }
}



export class ConflictException extends HttpAppError {
    constructor(
        message:string = "conflict",
        data:object | null = {},
        code:string = "CONFLICT"
    ) {
        super(message, 409, data, code)
    }
}





export class InternalServerErrorException extends HttpAppError {
    constructor(
        message:string = "internal server error",
        data:object | null = {},
        code:string = "INTERNAL_SERVER_ERROR"
    ) {
        super(message, 500, data, code)
    }
}



export class UNauthorizedException extends HttpAppError {
    constructor(
        message:string = "UNauthorizedException",
        data:object | null = {},
        code:string = "UNauthorizedException"
    ) {
        super(message, 401, data, code)
    }
}


export class TooManyRequestsException extends HttpAppError {
    constructor(
        message:string = "Many Requests",
        data:object | null = {},
        code:string = "RATE_LIMITER"
    ) {
        super(message, 429, data, code)
    }
}



