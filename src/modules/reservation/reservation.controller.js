import {allowTo} from '../../middleware/allowTo.js';
import {verifyJWT} from '../../middleware/verifyJWT.js';
import {validator} from '../../middleware/globaValidator.js';
import { asyncHandler } from '../../util/asyncHandler.js';
import * as reservationServices from './reservation.service.js';
import {createReservationSchema ,updateReservationSchema ,cancelReservationSchema,reservationIdSchema}from '../../validators/reservation.validator.js';
import { Router } from 'express';
import { paymentRouter } from '../payment/payment.controller.js';
export const reservationRouter = Router();

reservationRouter.use(verifyJWT);
reservationRouter.use(paymentRouter);
reservationRouter.post('/',allowTo('admin','receptionist'),validator({body:createReservationSchema}),asyncHandler(reservationServices.createReservation));
reservationRouter.get('/',allowTo('admin','manager','receptionist'),asyncHandler(reservationServices.getReservations));
reservationRouter.get('/:id',allowTo('admin','manager','receptionist'),validator({params:reservationIdSchema}),asyncHandler(reservationServices.getReservationById));
reservationRouter.patch('/:id',allowTo('admin','receptionist'),validator({params:reservationIdSchema,body:updateReservationSchema}),asyncHandler(reservationServices.updateReservation));
reservationRouter.patch('/:id/check-in',allowTo('admin','receptionist'),validator({params:reservationIdSchema}),asyncHandler(reservationServices.checkInReservation));
reservationRouter.patch('/:id/check-out',allowTo('admin','receptionist'),validator({params:reservationIdSchema}),asyncHandler(reservationServices.checkOutReservation));
reservationRouter.patch('/:id/cancel',allowTo('admin','manager','receptionist'),validator({params:reservationIdSchema,body:cancelReservationSchema}),asyncHandler(reservationServices.cancelReservation));


