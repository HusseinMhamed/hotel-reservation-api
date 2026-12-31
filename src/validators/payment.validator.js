import Joi from "joi";
import { objectId } from "./common.validator.js";
const Methods = ['cash','card','transfer']

export const createPaymentSchema = Joi.object({
    amount: Joi.number().integer().min(1).required(),
    method: Joi.string().valid(...Methods).required(),
    reference: Joi.when('method',{is:Joi.valid('card','transfer'),then:Joi.string().required(),otherwise:Joi.forbidden()})
})

export const paymentIdSchema = Joi.object({
    id:objectId.required()
})

