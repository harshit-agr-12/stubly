import { Request, Response } from "express";
import { AppError } from "../../common/errors/AppError.js";
import { getIdParam } from "../../common/validation/id.js";
import { cancelBookingService, getBookingsService } from "./bookings.service.js";

export const cancelBookingController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const bookingId = getIdParam(req);

  const booking = await cancelBookingService(bookingId, req.user.id);

  return res.status(200).json({
    message: "Booking cancelled successfully",
    booking,
  });
};

export const getBookingsForUserController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const bookings = await getBookingsService(req.user.id);

  return res.status(200).json({
    message: "Bookings fetched successfully",
    bookings,
  });
};
