import { guestModel } from "../../models/guest.js";
import {AppError} from '../../util/AppError.js'
export const createGuest = async (req ,res)=>{
    // const {fullName,phone,email,nationality} = req.body;
    // const newguest = {fullName,phone};
    // newguest.createdBy = req.user._id
    // if(email){
    //     newguest.email = email;
    // }
    // if(nationality){
    //     newguest.nationality = nationality;
    // }
    const createdguest= await guestModel.create({...req.body,createdBy:req.user._id});
    res.status(201).json({
        success: true,
        message:'Guest created',
        data: createdguest
    })
}

export const getGuests = async (req,res)=>{
    let {fullName , phone ,limit , page}= req.query;
    const guestFilter= {}
    if(fullName){
        guestFilter.fullName =fullName;
    }
    if(phone){
        guestFilter.phone = phone;
    }

    limit = Math.min(Number(limit)||10,100);
    page = Math.max(Number(page)||1,1);
    const [allGuests,total] = await Promise.all( [guestModel.find(guestFilter).skip((page-1)*limit).limit(limit).lean(),
        guestModel.countDocuments(guestFilter)
    ])

    res.status(200).json({
        success:true,
        data:{
            allGuests,
            pagination:{
                page,limit,total,
                totalPages: Math.ceil(total/limit)
            }
        }
        })  
}

export const getGuestById = async (req,res)=>{
    const {id} = req.params;
    const foundGuest = await guestModel.findById(id).lean();
    if(!foundGuest){
        throw new AppError("Guest not found",404);
    }
    res.status(200).json({
        success:true,
        data:foundGuest
    })
}

export const updateGuest = async (req,res)=>{
    const {id} = req.params;
    const updatedGuest =await guestModel.findByIdAndUpdate(id,req.body,{new:true,runValidators:true})
    if(!updatedGuest){
        throw new AppError("Guest not found",404);
    }
    res.status(200).json({
        success:true,
        message:"Guest Updated successfully",
        data: updatedGuest
    })
}

export const deleteGuest = async (req,res)=>{
    // we will implement soft Delete later 
    const {id} =req.params;
    const deletedGuest = await guestModel.findByIdAndDelete(id);
    if(!deletedGuest){
        throw new AppError("Guest not found", 404);
    }
    res.status(204).send()
}