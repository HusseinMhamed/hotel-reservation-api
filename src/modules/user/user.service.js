import {User} from '../../models/user.js'
import { AppError } from '../../util/AppError.js';
import {env} from '../../config/env.js'
export const createUser=async(req,res)=>{
    const {name , email ,password, role } = req.body;
    const foundUser = await User.findOne({email});
    if(foundUser){
        throw new AppError("user already exist",409);
    }
    const newUser=await User.create({name,email,role,passwordHash:password});
    const userResponse = newUser.toObject();
    delete userResponse.passwordHash;
    return res.status(201).json({success: true, message: "user created", data: userResponse})
}

export const getUsers = async (req,res)=>{
    const usersfilter = {};
    let {role , isActive , page , limit}= req.query;
    if(role){
        usersfilter.role= role;
    }   
    if(isActive){
        usersfilter.isActive = isActive=='false'?false : true;
    }
    if(limit && page){
        page = Math.max(1,parseInt(req.query.page) || 1);
        limit = Math.min(100,parseInt(req.query.limit) || 10 )
    }else{
        page = 1;
        limit = 10;
    }

    const [users,total] =await Promise.all([
    User.find(usersfilter).sort({createdAt:-1}).skip((page-1)*limit).limit(limit),
        User.countDocuments(usersfilter)
    ]) 

    res.status(200).json({success:true,message:"users"
        ,data: users,
        pagination:{
            page,
            limit,
            total,
            totalPages: limit==0||limit==1?total: Math.ceil(total/limit)
        }
    })

}

export const updateUser = async (req,res)=>{
    const foundUser =await User.findById(req.params.id);
    if(!foundUser){
        throw new AppError("user not found",404);
    }
    if(foundUser.email === env.SEED_ADMIN_EMAIL){
        throw new AppError("cannot edit admin account",400);
    }
    const updatedUser =await User.findByIdAndUpdate(req.params.id,req.body,{new:true , runValidators:true})
    res.status(200).json({success:true,message:"user updated successfully"
        ,updatedUser
    })
}

export const updateUserSatus = async (req,res)=>{
    const { isActive} = req.body
    const foundUser = await User.findById(req.params.id)
    if(!foundUser){
        throw new AppError("user not found",404);
    }
    if(req.params.id===req.user._id.toString() || foundUser.email == env.SEED_ADMIN_EMAIL ){
        throw new AppError("cannot edit your self or admin account",400);
    }
    const updatedUser=await User.findByIdAndUpdate(req.params.id,{isActive},{new:true, runValidators: true});
    res.status(200).json({
        success: true,
        message:"updated successflly",
        data:{id:updatedUser._id,isActive:updatedUser.isActive, userInfo: updatedUser}
    })
}