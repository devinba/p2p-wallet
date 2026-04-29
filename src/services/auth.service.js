import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export const register = async ({name, email, password}) => {
    const existingUser =  await User.findOne({ email });

    if(existingUser) {
        throw new AppError("Email already exist", 409);
    };

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        email,
        password : hashedPassword
    });

    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        balance: user.balance,
        role: user.role

    };
};

export const login = async ({email, password}) => {
    const user = await User.findOne({email});
    if(!user) {
        throw new AppError("Invalid email or password", 401);
    };

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new AppError("Invalid email or password", 401);
    };

    const token = jwt.sign(
        {id: user._id, role: user.role},
        process.env.JWT_SECRET,
        { expiresIn : process.env.JWT_EXPIRES_IN}
    );
    
    return token;
};

