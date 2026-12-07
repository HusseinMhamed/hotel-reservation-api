import mongoose, { Types } from "mongoose";

const guestSchema = mongoose.Schema({
    fullName:{
        type:String,
        minlength:3,
        maxlength:100,
        required: true
    },phone:{
        type:String,
        minlength:7,
        maxlength:20,
        required:true
    },email:{
        type:String,
        lowercase: true,
        trim: true
    },nationality:{
        type:String,
        minlength:2,
        maxlength:60
    },createdBy:{
        type: Types.ObjectId,
        ref:'user',
        required:true
    }
},{
    timestamps:true
})

export const guestModel = mongoose.model('guest',guestSchema);