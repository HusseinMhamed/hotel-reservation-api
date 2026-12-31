import mongoose from "mongoose";

const Methods = ['cash','card','transfer'];

const paymentSchema = mongoose.Schema({
    reservationId: {
        type:mongoose.Types.ObjectId,
        ref: 'reservation',
        required: true,
    },amount:{
        type: Number,
        min: 1,
        required:true
    },method:{
        type: String,
        enum: Methods,
        required:true
    },reference:{
        type: String,
        required: function(){return this.method!=="cash"}
    },receivedBy:{
        type: mongoose.Types.ObjectId,
        ref: 'user',
        required:true,
    },paidAt:{
        type: Date,
        default: Date.now,
    }
},{
    timestamps:true
})

paymentSchema.index({reservationId:1});
paymentSchema.index({paidAt:1});

export const paymentModel = mongoose.model('payment',paymentSchema);