import HttpError from "../common/Utils/Errors/app.error.js";
const globalErrorHandler = (err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        message: err.message || 'Internal Server Error',
        errorDetais: err
    });
};
export default globalErrorHandler;
