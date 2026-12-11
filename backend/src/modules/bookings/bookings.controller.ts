import { Request, Response } from "express";
import { AppError } from "../../common/errors/AppError.js";
import { cancelBookingService } from "./bookings.service.js";

export const cancelBookingController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const bookingId = req.params.id as string;

  if (!bookingId) {
    throw new AppError(400, "Invalid booking id");
  }

  const booking = await cancelBookingService(bookingId, req.user.id);

  return res.status(200).json({
    message: "Booking cancelled successfully",
    booking,
  });
};
