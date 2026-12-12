import { AppError } from "../../common/errors/AppError.js";
import { prisma } from "../../lib/prisma.js";

export async function cancelBookingService(bookingId: string, userId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      event: {
        select: {
          startsAt: true,
        },
      },
    },
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.userId !== userId) {
    throw new AppError(403, "You can only cancel your own booking");
  }

  if (booking.status === "CANCELLED") {
    throw new AppError(400, "Booking is already cancelled");
  }

  if (booking.event.startsAt.getTime() <= Date.now()) {
    throw new AppError(400, "Cannot cancel booking after event start time");
  }

  const [updatedBooking] = await prisma.$transaction([
    prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "CANCELLED",
      },
    }),
    prisma.event.update({
      where: { id: booking.eventId },
      data: {
        availableSeats: {
          increment: booking.tickets,
        },
      },
    }),
  ]);

  return updatedBooking;
}


export async function getBookingsService(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: {
      userId,
      status : "CONFIRMED",
    },
    include: {
      event: true,
    },
  });

  return bookings;
}