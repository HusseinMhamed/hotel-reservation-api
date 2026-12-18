import Joi from "joi";
import { objectId } from "./common.validator.js";
const roles = ['manager', 'receptionist']

export const createUserSchema = Joi.object({
    name: Joi.string().min(3).max(80).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/).min(8).max(72).required(),
    role: Joi.string().valid(...roles).default(roles[1])
})

export const updatedUserSchema = Joi.object({
    name: Joi.string().min(3).max(80),
    email: Joi.string().email().lowercase(),
    role: Joi.string().valid(...roles)
})

export const userIdParamSchema = Joi.object({
    id: objectId.required()
})

export const updateStatusSchema = Joi.object({
    isActive: Joi.boolean().required()
})