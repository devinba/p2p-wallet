import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true,
        trim: true,
    },
    email : {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        trim: true
    },
    role: {
        type: String,
        default : "user",
        enum: ["admin", "user"],
        
    },
    balance: {
        type: Number,
        default: 1000
    },
    isFrozen: {
        type: Boolean,
        default: false
                      
    },
   
}, { timestamps : true });

const User = mongoose.model("User", userSchema);

export default User;