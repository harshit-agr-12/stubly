import * as z from "zod";

export const cancelBookingSchema = z.object({
  bookingId: z.string().min(1, "Booking ID is required"),
})