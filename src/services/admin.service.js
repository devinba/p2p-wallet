import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";

export const getUsers = async (query) => {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};

    if(query.isFrozen !== undefined) {
        filter.isFrozen = query.isFrozen === "true";
    };

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
        .select("-password")
        .skip(skip)
        .limit(limit);

    return {
        data: users,
        pagination : {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };

};

export const freezeUser = async (id, isFrozen) => {
    if(isFrozen === undefined) {
        throw new AppError("IsFrozen field is missing", 400);
    };

    const user = await User.findByIdAndUpdate(
        id,
        { isFrozen },
        { new : true},
    ).select("-password");

    if(!user) throw new AppError("User not found", 404);

    return user;    
};

