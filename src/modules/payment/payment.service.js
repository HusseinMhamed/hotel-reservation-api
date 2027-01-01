import { resModel } from "../../models/reservation.js";
import { paymentModel } from "../../models/payment.js";
import mongoose from "mongoose";
import { AppError } from "../../util/AppError.js";
export const createPayment = async(req ,res)=>{
const session =await mongoose.startSession();   
try{
    session.startTransaction();
    const {reference , method , amount} = req.body;
    const reservationId = req.params.id;
    const foundReservation = await resModel.findById(reservationId).session(session);
    if(!foundReservation){
        throw new AppError("Reservation is not found",404);
    }
    const Payments = await paymentModel.find({reservationId}).session(session);
    let sum =0;
    for(let i=0;i<Payments.length;i++){
        sum+=Payments[i].amount;
    }
    if(foundReservation.totalAmount < sum+amount){
        throw new AppError("Payment exceeds remaining balance",409);
    }
    const createdPayment = await paymentModel.create([{
        reference,method, amount , reservationId,
        receivedBy:req.user._id,paidAt:Date.now()
    }],{session});
    await session.commitTransaction();
    res.status(201).json({
        success:true,
        message:"payment created successfully",
        data: createdPayment[0]
    })
}catch(err){
    await session.abortTransaction();
    throw err;
}finally{
    await session.endSession();
}
}

export const getPayments = async (req,res)=>{
    const reservationId = req.params.id;
    const foundReservation = await resModel.findById(reservationId);
    if(!foundReservation){
        throw new AppError("Reservation is not found", 404);
    }
    const foundPayments = await paymentModel.find({reservationId}).lean();
    res.status(200).json({success:true,
        data: foundPayments
    });
}