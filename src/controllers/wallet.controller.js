import * as walletService from "../services/wallet.service.js";

export const getBalance = async (req, res, next) => {
    try {
        const data = await walletService.getBalance(req.user.id);
        res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        next(error); 
    };
};

export const getTransactions = async (req, res, next) => {
    try {
        const { data, pagination } = await walletService.getTransactions(
            req.user.id,
            req.query
        );

        res.status(200).json({
            success: true,
            data,
            pagination
        });

    } catch (error) {
        next(error);
    };
};

export const transfer = async ( req, res, next ) => {
    try {
        const data = await walletService.transfer({
            senderId : req.user.id,
            ...req.body
        });

        res.status(200).json({
            success: true,
            message: "Transfer successfull",
            data
        });
    } catch(error) {
        next(error);
    };
};