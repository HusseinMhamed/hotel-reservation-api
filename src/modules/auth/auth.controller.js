import { Router } from "express";
import * as authService from './auth.service.js'
import { asyncHandler } from "../../util/asyncHandler.js";
import { validator } from "../../middleware/globaValidator.js";
import { changePasswordSchema, loginSchema } from "../../validators/auth.validator.js";
import { verifyJWT } from "../../middleware/verifyJWT.js";
export const authRouter = Router();

authRouter.post('/login',validator({body:loginSchema}), asyncHandler(authService.login));
authRouter.get('/me',verifyJWT,asyncHandler(authService.getMe));
authRouter.patch('/change-password',verifyJWT,validator({body:changePasswordSchema}),asyncHandler(authService.changePassword))