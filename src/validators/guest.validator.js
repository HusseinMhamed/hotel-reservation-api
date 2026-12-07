import Joi from "joi";
import { objectId } from "./common.validator.js";

export const createGuestSchema = Joi.object({
    fullName: Joi.string().min(3).max(100).required(),
    phone: Joi.string().min(7).max(20).required(),
    email:Joi.string().email(),
    nationality:Joi.string().min(2).max(60)
})

export const updateGuestSchema = Joi.object({
    fullName: Joi.string().min(3).max(100),
    phone: Joi.string().min(7).max(20),
    email:Joi.string().email(),
    nationality:Joi.string().min(2).max(60)
}).or('fullName','phone','email','nationality')

export const guestIdSchema = Joi.object({
    id: objectId.required()
})