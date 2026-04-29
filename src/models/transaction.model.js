import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    senderId : {
        type : mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true 
    },
    receiverId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ["refund", "transfer"]
    },
    note: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ["success", "failed"],
        default: "success"
    }

}, {timestamps : true});

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction; 