import { verifyJWT } from "../../middleware/verifyJWT.js";
import { validator } from "../../middleware/globaValidator.js";
import { paymentIdSchema,createPaymentSchema } from "../../validators/payment.validator.js";
import { Router } from "express";
import { allowTo } from "../../middleware/allowTo.js";
import { asyncHandler } from "../../util/asyncHandler.js";
import * as paymentServices from './payment.service.js'
export const paymentRouter = Router();


paymentRouter.post('/:id/payments',allowTo('admin','receptionist'),validator({params:paymentIdSchema,body:createPaymentSchema}),asyncHandler(paymentServices.createPayment));
paymentRouter.get('/:id/payments',allowTo('admin','manager'),validator({params:paymentIdSchema}),asyncHandler(paymentServices.getPayments));


