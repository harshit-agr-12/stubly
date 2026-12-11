import express from "express";
import { authMiddleware } from "../../common/middleware/auth.middleware.js";
import { cancelBookingController } from "./bookings.controller.js";

const { Router } = express;
const router = Router();

// reouter.post('/events/:id/book' , bookEventController);

// router.post('/events/:id/add-seats' , addSeatsToEventController);

// router.get('/bookings/me' , getMyBookingsController);

router.post("/:id/cancel", authMiddleware, cancelBookingController);

export default router;