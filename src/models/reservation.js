import mongoose, { Types } from "mongoose";

const STATE = ['confirmed','checked_in','checked_out','cancelled']

const reservationSchema = mongoose.Schema({
    guestId:{
        type: Types.ObjectId,
        ref:'guest',
        required: true
    },roomId:{
        type: Types.ObjectId,
        ref:'room',
        required: true
    },checkInDate:{
        type: Date,
        required:true,
        // validate:{
        //     validator: (date)=>date> new Date.now(),
        //     message:"you cannot add past time"
        // }
    },checkOutDate:{
        type:Date,
        required:true,
        validate:{
            validator: function(date){ return date>this.checkInDate},
            message:"check out date must be greater than check in date"
        }
    },numberOfGuests:{
        type: Number,
        required: true,
        min: 1
    },nightlyRateSnapshot:{
        type: Number,
        required:true,
        min:1
    },totalAmount:{
        type:Number,
        required: true,
        min: 1
    },status:{
        type:String,
        enum: STATE,
        default: STATE[0]
    },
    checkedInAt:{
        type: Date
    },checkedOutAt:{
        type:Date
    },cancelledAt:{
        type: Date
    },cancelReason:{
        type: String,
    },cancelledBy:{
        type: Types.ObjectId,
        ref:'user'
    },createdBy:{
        type: Types.ObjectId,
        ref:'user',
        required:true
    }
},{
    timestamps:true
})

reservationSchema.index({roomId:1,checkInDate:1,checkOutDate:1,status:1})
reservationSchema.index({guestId:1})

export const resModel = mongoose.model('reservation',reservationSchema);