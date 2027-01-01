import { resModel } from "../../models/reservation.js";
import { guestModel } from "../../models/guest.js";
import {AppError} from '../../util/AppError.js'
import { roomModel } from "../../models/room.js";
import mongoose from "mongoose";
export const createReservation = async (req ,res)=>{
    const session = await mongoose.startSession();
    try{

    session.startTransaction();
    let {numberOfGuests , checkOutDate , checkInDate , roomId , guestId} = req.body;
    const foundGuest =await guestModel.findById(guestId).session(session);
    if(!foundGuest){
        throw new AppError("Guest not found",404);
    }

    const foundRoom =await roomModel.findById(roomId).session(session).lean();
    if(!foundRoom){
        throw new AppError("Room not found",404);
    }
    if(foundRoom.status!=='active'){
        throw new AppError("the room is not available for reservation",400);
    }
    if(numberOfGuests>foundRoom.capacity){
        throw new AppError("Number of guests exceeds room capacity",400);
    }
    checkInDate = new Date(checkInDate);
    checkOutDate = new Date(checkOutDate);
    const conflictRooms = await resModel.findOne({
        roomId,
        status:{$in:['confirmed', 'checked_in']},
        checkInDate:{$lt:checkOutDate},
        checkOutDate:{$gt:checkInDate},
    }).session(session);
    if(conflictRooms){
        throw new AppError("Room is not available for the selected dated",409);
    }
    const nights = Math.round((checkOutDate - checkInDate) /(1000*60*60*24));
    const totalAmount = foundRoom.nightlyRate * nights;
    const reserved =await resModel.create([{
    nightlyRateSnapshot: foundRoom.nightlyRate,
    guestId,roomId, checkInDate,checkOutDate,
    numberOfGuests,totalAmount,createdBy:req.user._id
    }],{session});
    await session.commitTransaction();
    res.status(201).json({
        success:true,
        message:"Reservation created",
        data: reserved
    });
}catch(err){
    await session.abortTransaction();
    throw err;
}
finally{
   await session.endSession();
}
}

export const getReservations = async (req , res)=>{
    let {toDate , fromDate , guestId , roomId,status , limit , page} = req.query;
    const reservationFilter = {};
    if(guestId){
        const foundGuest =await guestModel.findById(guestId).lean();
        if(!foundGuest){
            throw new AppError("Room not found",404);
        }
        reservationFilter.guestId =guestId
    }
    if(roomId){
        const foundRoom =await roomModel.findById(roomId).lean();
        if(!foundRoom){
            throw new AppError("Room not found",404);
        }
        reservationFilter.roomId = roomId
    }
    if(toDate){
        toDate = new Date(toDate);
        reservationFilter.checkInDate= {$lte: toDate}
    }
    if(fromDate){
        fromDate = new Date(fromDate);
        reservationFilter.checkOutDate={$gte: fromDate};
    }
    if(status){
        reservationFilter.status = status;
    }

    limit = Math.min(Number(limit)||10,100);
    page = Math.max(Number(page)||1,1);

    const [reservedDates,total] =await Promise.all([
         resModel.find(reservationFilter).skip((page-1)*limit).limit(limit).lean()
        ,resModel.countDocuments(reservationFilter)
    ])

    res.status(200).json({
        success:true,
        data: {reservations:reservedDates,
            pagination:{
            limit,
            page,
            total,
            totalPages : Math.ceil(total/limit)
        }
        }
    })

}

export const getReservationById = async (req,res)=>{
    const {id} = req.params;
    const foundReservation = await resModel.findById(id);
    if(!foundReservation){
        throw new AppError("Reservation not found",404);
    }
    res.status(200).json({
        success:true,
        data:foundReservation
    })
}

export const updateReservation = async (req,res,next)=>{
    const session = await mongoose.startSession();
    try{

    session.startTransaction()
    const {id} = req.params;
    let {checkInDate,checkOutDate,roomId,numberOfGuests} = req.body;
     const foundReservation = await resModel.findById(id).session(session);
    if(!foundReservation){
        throw new AppError("Reservation not found",404);
    }
    if(foundReservation.status != 'confirmed'){
        throw new AppError("Only confirmed reservations can be updated",400);
    }
    const roomChanged = roomId && !new mongoose.Types.ObjectId(roomId).equals(foundReservation.roomId);
    const newcheckInDate = checkInDate ? new Date(checkInDate) : foundReservation.checkInDate;
    const newcheckOutDate = checkOutDate ? new Date(checkOutDate): foundReservation.checkOutDate 
    const dateChanged = (newcheckInDate.getTime()!==foundReservation.checkInDate.getTime()) ||
                         (newcheckOutDate.getTime()!==foundReservation.checkOutDate.getTime());
    roomId = roomId || foundReservation.roomId;
    let conflict =null ;
    const foundRoom =await roomModel.findById(roomId).session(session);
    if(!foundRoom){
        throw new AppError("Room not found",404);
    }
    if(roomChanged && foundRoom.status!=="active"){
        throw new AppError("the room is not available for update",400);
    }
    if(roomChanged || dateChanged){
        conflict = await resModel.findOne({
            _id :{$ne:id},
            status:{$in: ['confirmed','checked_in']},
            roomId,
            checkInDate:{$lt:newcheckOutDate},
            checkOutDate:{$gt:newcheckInDate}
        }).session(session);
    }
    if(conflict){
       throw new AppError("Room is not avaliable for the selected dates",409);
    }
    numberOfGuests = numberOfGuests ? numberOfGuests : foundReservation.numberOfGuests;
    if(numberOfGuests > foundRoom.capacity){
        throw new AppError ('Number of guests is greater than room capacity',400);
    }
    if(newcheckOutDate<=newcheckInDate){
        throw new AppError("check out date must be greater than check in date",400);
    }

    const nights = Math.round((newcheckOutDate-newcheckInDate) / (1000*60*60*24));
    const totalAmount = foundRoom.nightlyRate * nights;
    Object.assign(foundReservation , 
        {checkInDate:newcheckInDate,
        checkOutDate:newcheckOutDate,
        roomId,
        numberOfGuests,
        nightlyRateSnapshot: foundRoom.nightlyRate,
        totalAmount}
    );

    await foundReservation.save({session});
    await session.commitTransaction()
    res.status(200).json({success:true,
        message:"reservation updated successfully",
        data:foundReservation});
}catch(err){
    await session.abortTransaction();
    throw err;
}finally{
    await session.endSession()
}
}

export const checkInReservation = async (req , res)=>{
    const {id} = req.params;
    const foundReservation = await resModel.findById(id);
    if(!foundReservation){
        throw new AppError("Reservation not found", 404);
    }
    if(foundReservation.status !== 'confirmed' ){
        throw new AppError("Only confirmed reservation can be checked in",400);
    }
    if(foundReservation.checkInDate> Date.now()){
        throw new AppError("you cannot enter before checkin date",400);
    }

    foundReservation.status = 'checked_in';
    foundReservation.checkedInAt = new Date();
    await foundReservation.save();
    res.status(200).json({
        success:true,
        message:"reservation is checked in successfully",
        data: foundReservation
    })
}

export const checkOutReservation = async (req,res)=>{
    const {id} = req.params;
    const foundReservation = await resModel.findById(id);
    if(!foundReservation){
        throw new AppError("Reservation is not found",404);
    }
    if(foundReservation.status!=='checked_in'){
        throw new AppError("Only checked-in reservation can be checked out",400);
    }
    foundReservation.status = 'checked_out';
    foundReservation.checkedOutAt = new Date();
    await foundReservation.save();
    res.status(200).json({
        success:true,
        message:"reservation is checked out successfully",
        data: foundReservation
    })
}

export const cancelReservation = async (req , res)=>{
    const {id} = req.params;
    const foundReservation =await resModel.findById(id);
    if(!foundReservation){
        throw new AppError("Reservation is not found",404);
    }
    if(foundReservation.status ==='cancelled' || foundReservation.status === 'checked_out'){
        throw new AppError("Cannot cancel a copleted or already cancelled reservation",400);
    }
    foundReservation.status ='cancelled';
    foundReservation.cancelledAt= new Date();
    foundReservation.cancelReason = req.body.reason;
    foundReservation.cancelledBy = req.user._id;
    await foundReservation.save();
    res.status(200).json({
        success:true,
        message:"reservation is cancelled successfully",
        data: foundReservation
    })
} 

