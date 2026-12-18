import { Router } from "express";
import * as roomServices from './room.service.js';
import { asyncHandler } from "../../util/asyncHandler.js";
import { validator } from "../../middleware/globaValidator.js";
import { createRoomSchema , updateRoomSchema, roomIdSchema,availabilityQuerySchema,updateRoomStatusSchema } from "../../validators/roomValidator.js";
import { allowTo } from "../../middleware/allowTo.js";
import { verifyJWT } from "../../middleware/verifyJWT.js";
export const roomRouter = Router();

roomRouter.post('/',verifyJWT,allowTo('admin','manager'),validator({body:createRoomSchema}),asyncHandler(roomServices.createRoom))
roomRouter.get('/',verifyJWT,allowTo('admin','manager','receptionist'),asyncHandler(roomServices.getRooms));
roomRouter.get('/availability', verifyJWT, allowTo('admin', 'manager', 'receptionist'), validator({ query: availabilityQuerySchema }), asyncHandler(roomServices.getAvailableRooms))
roomRouter.get('/:id',verifyJWT,allowTo('admin','manager','receptionist'),validator({params:roomIdSchema}),asyncHandler(roomServices.getRoomById));
roomRouter.patch('/:id',verifyJWT,allowTo('admin','manager'),validator({params:roomIdSchema,body:updateRoomSchema}),asyncHandler(roomServices.updateRoom));
roomRouter.delete('/:id',verifyJWT,allowTo('admin'),validator({params:roomIdSchema}),asyncHandler(roomServices.deleteRoom));
roomRouter.patch('/:id/status',verifyJWT,allowTo('admin','manager'),validator({params:roomIdSchema,body:updateRoomStatusSchema}),asyncHandler(roomServices.updateRoomStatus))