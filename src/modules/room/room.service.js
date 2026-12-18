
import { roomModel } from "../../models/room.js"
import {AppError} from '../../util/AppError.js'
import { resModel } from "../../models/reservation.js";
export const createRoom = async (req ,res)=>{
    const room = await roomModel.create(req.body);
    return res.status(201).json({success:true,
        message:"Room created", data:room});
}

export async function getRooms(req,res){
    let roomFilter={};
    let {floor , status , type , limit , page} = req.query;
    if(floor){
        roomFilter.floor=floor;
    }
    if(status){
        roomFilter.status = status;
    }
    if(type){
        roomFilter.type= type;
    }
    limit = Math.min(100,parseInt(limit))||10;
    page = Math.max(parseInt(page)||1,1);
    const [foundRooms,total] =await Promise.all([roomModel.find(roomFilter).skip((page-1)*limit).limit(limit).lean(),
        roomModel.countDocuments(roomFilter)
    ]);
    res.status(200).json({
        success:true,
        message:`Found ${total} rooms`,
        data: {rooms:foundRooms ,pagination:{page,limit,total,totalPages: limit==0?foundRooms.length:Math.ceil(total/limit)}}
    })
} 

export const getRoomById=async(req,res)=>{
    const {id} = req.params;
    const foundRoom= await roomModel.findById(id).lean()
    if(!foundRoom){
        throw new AppError("Room not found",404);
    }
    res.status(200).json({success:true,data:foundRoom});
}

export const updateRoom = async (req,res)=>{
    const id = req.params.id;
    const {capacity} = req.body
    // here we will ensure that there is no reservations if capacity changed
    const foundRoom =await roomModel.findById(id);
    if(!foundRoom){
        throw new AppError('room not found',404);
    }
    if(capacity && capacity < foundRoom.capacity){
        const conflict =await resModel.findOne({roomId:id,
            status: { $in: ['confirmed', 'checked_in'] },
            numberOfGuests:{$gt:capacity},
            checkOutDate: {$gt:new Date()},
        })
    
        if(conflict){
            throw new AppError("cannot update reserved room",400);
        }
    }
    Object.assign(foundRoom,req.body);
    await foundRoom.save();

    res.status(200).json({
        success:true,
        message:"Room updated",
        data: foundRoom
    })   
}

export const deleteRoom = async(req,res)=>{
    const id = req.params.id;
        const conflict =await resModel.findOne({roomId:id,
        status: { $in: ['confirmed', 'checked_in'] },
        checkOutDate: {$gt:new Date()},
    })
    if(conflict){
        throw new AppError("cannot update reserved room",400);
    }
    const foundRoom = await roomModel.findByIdAndDelete(id);
    if(!foundRoom){
        throw new AppError("room not found",404);
    }
    res.status(204).send({success:true,message:"room deleted successfully"});
}

export const getAvailableRooms = async(req,res)=>{
    let {checkInDate,checkOutDate,capacity ,limit , page } = req.query;
    const roomFilter = {status:'active'};
    if(capacity){
        roomFilter.capacity = {$gte:Number(capacity)};
    }
    checkInDate = new Date(checkInDate);
    checkOutDate = new Date(checkOutDate);
    const conflict= await resModel.find({
        status: {$in:['confirmed','checked_in']},
        checkInDate:{$lt:checkOutDate},
        checkOutDate:{$gt:checkInDate}
    }).distinct('roomId')
    roomFilter._id = {$nin:conflict}
    limit = Math.min(Number(limit) || 10 ,100);
    page = Math.max(Number(page)||1,1);
    const [foundRooms,total] =await Promise.all([roomModel.find({...roomFilter}).skip((page-1)*limit).limit(limit).lean(),
        roomModel.countDocuments(roomFilter)
    ])
    res.status(200).json({success:true,data:{rooms:foundRooms
        ,pagination:{
            limit,page,allpages: Math.ceil(total / limit)
        }
    }})
}

export const updateRoomStatus = async (req,res)=>{
    const {id} = req.params;
    const {status} = req.body
    const foundRoom =await roomModel.findById(id);
    if(!foundRoom){
        throw new AppError("Room not found",404);
    }
    if(foundRoom.status === status){
        throw new AppError(`Room already ${status}`,400);
    }
    if(status === "maintenance"){
        const conflict =await resModel.findOne({
            roomId:id,
            status: { $in: ['confirmed', 'checked_in'] },
            checkOutDate:{$gt:new Date()}
        })
    
        if(conflict){
            throw new AppError("room is reserved",409)
        }
    }
    foundRoom.status= status;
    await foundRoom.save();
    res.status(200).json({
        success:true,
        message:"room updated successfully",
        data:foundRoom
    })
}