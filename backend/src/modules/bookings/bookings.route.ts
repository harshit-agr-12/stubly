import express from "express";
import { authMiddleware } from "../../common/middleware/auth.middleware.js";
import { cancelBookingController , getBookingsForUserController } from "./bookings.controller.js";

const { Router } = express;
const router = Router();


router.post("/:id/cancel", authMiddleware, cancelBookingController);

router.get("/me" , authMiddleware , getBookingsForUserController);

export default router;