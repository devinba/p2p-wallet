import * as adminService from "../services/admin.service.js";

export const getUsers = async (req, res, next) => {
    try {
        const { data, pagination } = await adminService.getUsers(req.query);
        res.status(200).json({
            success: true,
            data,
            pagination
        });

    } catch (error) {
        next(error);
    }
};

export const freezeUser = async (req, res, next) => {
    try {
        const user = await adminService.freezeUser(req.params.id, req.body.isFrozen);
        res.status(200).json({
            success: true,
            message: user.isFrozen? "Account frozen successfully" : "Account unfrozen successfully",
            data: {
                _id: user._id,
                email: user.email,
                isFrozen: user.isFrozen
            }
        });
    } catch (error) {
        next(error);
    }
};

