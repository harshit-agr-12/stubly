import { Request, Response } from "express";
import { AppError } from "../../common/errors/AppError.js";
import { cancelBookingService , getBookingsService } from "./bookings.service.js";

function getIdParam(req: Request): string {
	const { id } = req.params;

	if (typeof id !== "string") {
		throw new AppError(400, "Invalid event id");
	}

	return id;
}

export const cancelBookingController = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  

  const bookingId = getIdParam(req);

  if (!bookingId) {
    throw new AppError(400, "Invalid booking id");
  }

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
