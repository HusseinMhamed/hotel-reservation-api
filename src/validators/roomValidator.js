import Joi from "joi";
import { objectId } from "./common.validator.js";
const types = ['single', 'double','suite']

export const createRoomSchema = Joi.object({
    roomNumber: Joi.string().min(2).max(10).uppercase().regex(/^[A-Za-z0-9-]+$/).required(),
    type: Joi.string().valid(...types).required(),
    capacity: Joi.number().integer().min(1).max(6).required(),
    nightlyRate: Joi.number().integer().min(1).required(),
    floor: Joi.number().integer().min(0).max(50).optional(),
    amenities: Joi.array().items(Joi.string()).max(10)
})

export const updateRoomSchema = Joi.object({
    roomNumber: Joi.string().min(2).max(10).uppercase().regex(/^[A-Za-z0-9-]+$/),
    type: Joi.string().valid(...types),
    capacity: Joi.number().integer().min(1).max(6),
    nightlyRate: Joi.number().integer().min(1),
    floor: Joi.number().integer().min(0).max(50).optional(),
    amenities: Joi.array().items(Joi.string()).max(10),
}).or('roomNumber','type','capacity','nightlyRate','floor','amenities')

export const roomIdSchema = Joi.object({
    id: objectId.required()
})

export const updateRoomStatusSchema = Joi.object({
    status: Joi.string().valid("active","maintenance").required()
})

export const availabilityQuerySchema = Joi.object({
    checkInDate: Joi.date().iso().min('now').required(),
    checkOutDate: Joi.date().iso().greater(Joi.ref('checkInDate')).required(),
    capacity: Joi.number().integer(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
})

