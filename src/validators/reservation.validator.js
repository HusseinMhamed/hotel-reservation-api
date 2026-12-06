import Joi from "joi";
import { objectId } from "./common.validator.js";

export const createReservationSchema = Joi.object({
    guestId: objectId.required(),
    roomId: objectId.required(),
    checkInDate: Joi.date().iso().min('now').required(),
    checkOutDate: Joi.date().iso().greater(Joi.ref('checkInDate')).required(),
    numberOfGuests: Joi.number().integer().min(1).required(),
})

export const updateReservationSchema = Joi.object({
    roomId: objectId,
    checkInDate: Joi.date().iso().min('now'),
    checkOutDate: Joi.date().iso().greater(Joi.ref('checkInDate')),
    numberOfGuests: Joi.number().integer().min(1),
}).or('roomId','checkInDate','checkOutDate','numberOfGuests')

export const cancelReservationSchema = Joi.object({
    reason: Joi.string().min(5).max(200).required()
})

export const reservationIdSchema = Joi.object({
    id:objectId.required()
})