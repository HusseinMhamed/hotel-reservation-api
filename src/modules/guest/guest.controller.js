import { validator } from "../../middleware/globaValidator.js";
import { createGuestSchema,updateGuestSchema ,guestIdSchema} from "../../validators/guest.validator.js";
import { Router } from "express";
import { verifyJWT } from "../../middleware/verifyJWT.js";
import * as guestService from './guest.service.js'
import { asyncHandler } from "../../util/asyncHandler.js";
import {allowTo} from '../../middleware/allowTo.js'

export const guestRouter = Router();

guestRouter.post('/',verifyJWT,allowTo('admin','receptionist'),validator({body:createGuestSchema}),asyncHandler(guestService.createGuest));
guestRouter.get('/',verifyJWT,allowTo('admin','manager','receptionist'),asyncHandler(guestService.getGuests));
guestRouter.get('/:id',verifyJWT,allowTo('admin','manager','receptionist'),validator({params:guestIdSchema}),asyncHandler(guestService.getGuestById));
guestRouter.patch('/:id',verifyJWT,allowTo('admin','receptionist'),validator({body:updateGuestSchema,params:guestIdSchema}),asyncHandler(guestService.updateGuest));
guestRouter.delete('/:id',verifyJWT,allowTo('admin'),validator({params:guestIdSchema}),asyncHandler(guestService.deleteGuest));
