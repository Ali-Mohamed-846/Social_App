class HttpAppError extends Error{
    message ;
    statusCode;
    data;
    code ;
    constructor(
 message:string ,
    statusCode:number = 400,
    data:object|null = {},
    code:string = 'BAD_REQUEST' 

    ){
        super(message)
        this.message = message
        this.statusCode = statusCode
        this.code = code
        this.data = data
    }
}


export default HttpAppError;