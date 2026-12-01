import { validator } from "../../middleware/globaValidator.js";
// import { UserSignUpSchema } from "../../validators/user.js";
import { createUserSchema,updatedUserSchema ,updateStatusSchema,userIdParamSchema} from "../../validators/user.validator.js";
import { Router } from "express";
import { verifyJWT } from "../../middleware/verifyJWT.js";
import * as userService from "./user.service.js";
import { asyncHandler } from "../../util/asyncHandler.js";
import {allowTo} from '../../middleware/allowTo.js'
export const userRouter = Router();

// userRouter.post('/create',validator({body:UserSignUpSchema}),asyncHandler(userService.signUp));
userRouter.post('/create',verifyJWT,allowTo('admin'),validator({body:createUserSchema}),asyncHandler(userService.createUser))
userRouter.get('/getall',verifyJWT,allowTo('admin'),asyncHandler(userService.getUsers));
userRouter.patch('/:id',verifyJWT,allowTo('admin'),validator({params:userIdParamSchema,body:updatedUserSchema}),asyncHandler(userService.updateUser));
userRouter.patch('/:id/status',verifyJWT,allowTo('admin'),validator({params:userIdParamSchema,body:updateStatusSchema}),asyncHandler(userService.updateUserSatus));

