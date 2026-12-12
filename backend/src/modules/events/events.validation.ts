import * as z from "zod";

export const createEventSchema = z
	.object({
		eventCode: z.string().trim().min(1, "Event code is required").max(50),
		name: z.string().trim().min(1, "Event name is required").max(200),
		venue: z.string().trim().min(1, "Venue is required").max(200),
		category: z.string().trim().min(1, "Category is required").max(100),
		startsAt: z.coerce.date(),
		ticketPrice: z.coerce.number().positive("Ticket price must be greater than 0"),
		totalSeats: z.coerce.number().int("Total seats must be a whole number").min(1, "Total seats must be at least 1"),
		availableSeats: z.coerce.number().int("Available seats must be a whole number").min(0, "Available seats cannot be negative"),
	})
	.refine((data) => data.availableSeats <= data.totalSeats, {
		message: "Available seats must be less than or equal to total seats",
		path: ["availableSeats"],
	});

export const updateEventSchema = z
	.object({
		eventCode: z.string().trim().min(1, "Event code cannot be empty").max(50).optional(),
		name: z.string().trim().min(1, "Name cannot be empty").max(200).optional(),
		venue: z.string().trim().min(1, "Venue cannot be empty").max(200).optional(),
		category: z.string().trim().min(1, "Category cannot be empty").max(100).optional(),
		startsAt: z.coerce.date().optional(),
		ticketPrice: z.coerce.number().positive("Ticket price must be greater than 0").optional(),
		totalSeats: z.coerce.number().int("Total seats must be a whole number").min(1, "Total seats must be at least 1").optional(),
		availableSeats: z.coerce.number().int("Available seats must be a whole number").min(0, "Available seats cannot be negative").optional(),
	})
	.refine(
		(data) => {
			if (data.totalSeats === undefined || data.availableSeats === undefined) {
				return true;
			}

			return data.availableSeats <= data.totalSeats;
		},
		{
			message: "Available seats must be less than or equal to total seats",
			path: ["availableSeats"],
		}
	);

export const searchEventsSchema = z
	.object({
		name: z.string().trim().max(200).optional(),
		venue: z.string().trim().max(200).optional(),
		category: z.string().trim().max(100).optional(),
		dateFrom: z.coerce.date().optional(),
		dateTo: z.coerce.date().optional(),
		minPrice: z.coerce.number().nonnegative("Minimum price cannot be negative").optional(),
		maxPrice: z.coerce.number().nonnegative("Maximum price cannot be negative").optional(),
	})
	.refine(
		(data) => {
			if (data.dateFrom && data.dateTo) {
				return data.dateFrom <= data.dateTo;
			}

			return true;
		},
		{
			message: "dateFrom must be before or equal to dateTo",
			path: ["dateFrom"],
		}
	)
	.refine(
		(data) => {
			if (data.minPrice !== undefined && data.maxPrice !== undefined) {
				return data.minPrice <= data.maxPrice;
			}

			return true;
		},
		{
			message: "minPrice must be less than or equal to maxPrice",
			path: ["minPrice"],
		}
	);

export const bookEventSchema = z.object({
	tickets: z.coerce.number().int("Tickets must be a whole number").min(1, "Tickets must be at least 1"),
});

export const addSeatsSchema = z.object({
	seats: z.coerce
		.number()
		.int("Seats must be a whole number")
		.min(1, "Seats must be at least 1"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsInput = z.infer<typeof searchEventsSchema>;
export type BookEventInput = z.infer<typeof bookEventSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
