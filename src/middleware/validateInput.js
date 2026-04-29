import AppError from "../utils/AppError.js";

const validateInput = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        if(!result.success) {
            const message = result.error.errors[0].message
            return next(new AppError(message, 400));
        }

        req.body = result.data;
        next();
    };
};
   
export default validateInput; 