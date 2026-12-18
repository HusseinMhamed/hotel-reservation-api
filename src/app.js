import { connectionDB } from "./config/database.js"
import { userRouter } from "./modules/user/user.controller.js";
import { globalErrorHandler } from "./util/globalErrorHandler.js";
import { authRouter } from "./modules/auth/auth.controller.js";
import cookieParser from "cookie-parser";
import { roomRouter } from "./modules/room/room.controller.js";
import { guestRouter } from "./modules/guest/guest.controller.js";
import {reservationRouter} from './modules/reservation/reservation.controller.js'
export const bootstrab =async (app,express)=>{
    app.use(express.json());
    await connectionDB();
    app.use(cookieParser())
    app.use('/api/v1/reservations', reservationRouter)
    app.use('/api/v1/users',userRouter)
    app.use('/api/v1/auth',authRouter);
    app.use('/api/v1/rooms',roomRouter);
    app.use('/api/v1/guests',guestRouter);
    app.use(globalErrorHandler)
    app.use((req,res)=>{
        return res.status(404).json({message:"Route or method not found"});
    })
}