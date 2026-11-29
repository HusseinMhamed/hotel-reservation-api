import { env } from "../config/env.js";
export const globalErrorHandler = (err , req ,res , next)=>{
    if(err.code===11000){
        const fields = Object.keys(err.keyValue).map(item => ({field:item, message:`this ${item} already exist`}) );
        return res.status(409).json({
            success: false,
            message : "Dublicate value",
            errors: fields
        })
    }
    if(err.name=== 'CastError'){
        return res.status(400).json({
            success: false,
            message:"Invalid ID fromat",
            errors:[
                {"field":err.path,message:"cast to ObjectId failed"}
            ]
        })
    }
    if(err.name === 'ValidationError'){
        const errors=Object.values(err.errors).map(item =>({field:item.path,message:item.message}))
        return res.status(400).json({
            success:false,
            message: "Validation failed",
            errors
        })
    }
    const statusCode = err.statusCode || 500;
    const message = err.message || "internal server Error"
    const finalMessage = (env.NODE_ENV==="production" && statusCode === 500)?"internal server error": message
    return res.status(statusCode).json({success: false,message:finalMessage})
}