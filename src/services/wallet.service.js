import User from "../models/user.model.js";
import Transaction from "../models/transaction.model.js";
import AppError from "../utils/AppError.js";
import mongoose from "mongoose";

export const getBalance = async (userId) => {
    const user = await User.findById(userId);

    if(!user) {
        throw new AppError("User not found", 404);

    }
    return { balance : user.balance };
};

export const getTransactions = async (userId, query) => {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page -1) * limit;
    const sortBy = query.sortBy || "createdAt";
    const order = query.order === "asc" ? 1 : -1;

    const filter = {
        $or : [{senderId: userId}, {receiverId: userId}]
    }

    if(query.type) {
        filter.type = query.type
    };

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
        .sort({ [sortBy] : order})
        .skip(skip)
        .limit(limit);
    
    return {
        data : transactions,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) 

        }
    };
};

export const transfer = async ({senderId, receiverEmail, amount, note}) => {
    const sender = await User.findById(senderId);
    const receiver = await User.findOne({
        email : receiverEmail
    });

    if(!receiver) throw new AppError("Receiver not found", 404);
    if(sender._id.equals(receiver._id)) throw new AppError("Cannot transfer to yourself", 400);
    if(sender.isFrozen) throw new AppError("Your account is frozen", 403);
    if(receiver.isFrozen) throw new AppError("Receiver account is frozen", 403);
    if(sender.balance < amount) throw new AppError("Insufficient balance", 402);

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        await User.findByIdAndUpdate(
            sender._id,
            { $inc : { balance : -amount}},
            {session}
        );


        await User.findByIdAndUpdate(
            receiver._id,
            { $inc : { balance : amount}},
            { session }
        );

        await Transaction.create([{
            senderId : sender._id,
            receiverId: receiver._id,
            amount,
            type: "transfer",
            note,
            status : "success"
        }], { session });

        await session.commitTransaction();

        return {
            transferredAmount : amount,
            newBalance : sender.balance - amount,
            receiver : receiverEmail
        };

    } catch (error) {
        await session.abortTransaction();
        throw error;

    } finally {
        session.endSession();
    }
};

