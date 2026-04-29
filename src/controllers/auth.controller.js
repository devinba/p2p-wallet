import * as authService  from "../services/auth.service.js"

export const register = async (req, res, next) => {
    try {
        const user = await authService.register(req.body);

        res.status(201).json({
            success: true,
            message: "Account created successfully",
           data: user 
        });
    } catch(error) {
        next(error)
    };
};


export const login = async (req, res, next) => {
    try {
         const token = await authService.login(req.body);
         res.status(200).json({
            success : true,
            message: "Login successfull",
            token
         });
    } catch (error) {
        next(error);

    };
};

