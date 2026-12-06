
import { roomModel } from "../../models/room.js"
import {AppError} from '../../util/AppError.js'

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
    // here we will ensure that there is no reservations if capacity changed
    const foundRoom = await roomModel.findByIdAndUpdate(id,req.body,{new:true,runValidators:true});
    if(!foundRoom){
        throw new AppError('room not found',404);
    }

    res.status(200).json({
        success:true,
        message:"Room updated",
        data: foundRoom
    })   
}

export const deleteRoom = async(req,res)=>{
    const id = req.params.id;
    // here we will ensure that there is no reservations if capacity changed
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