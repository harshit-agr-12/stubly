import { AppError } from "../../common/errors/AppError.js";
import { prisma } from "../../lib/prisma.js";
import crypto from "crypto";
import type {
	CreateEventInput,
	SearchEventsInput,
	UpdateEventInput,
} from "./events.validation.js";

function generateEventCode() {
	return `EVT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createEventService(input: CreateEventInput) {
	if(input.eventCode){
		const existing = await prisma.event.findUnique({
			where: { eventCode: input.eventCode },
		});
		if (existing) {
			throw new AppError(409, "Event code already exists");
		}
	}else{
		input.eventCode = generateEventCode();
	}

	

	return prisma.event.create({
		data: {
			eventCode: input.eventCode,
			name: input.name,
			venue: input.venue,
			category: input.category,
			startsAt: input.startsAt,
			ticketPrice: input.ticketPrice.toString(),
			totalSeats: input.totalSeats,
			availableSeats: input.availableSeats,
		},
	});
}

export async function getUpcomingEventsService() {
	return prisma.event.findMany({
		where: {
			startsAt: {
				gt: new Date(),
			},
		},
		orderBy: {
			startsAt: "asc",
		},
	});
}

export async function searchEventsService(filters: SearchEventsInput) {
	return prisma.event.findMany({
		where: {
			startsAt: {
				gte: filters.dateFrom ?? new Date(),
				...(filters.dateTo ? { lte: filters.dateTo } : {}),
			},
			...(filters.name
				? {
						name: {
							contains: filters.name,
							mode: "insensitive",
						},
					}
				: {}),
			...(filters.venue
				? {
						venue: {
							contains: filters.venue,
							mode: "insensitive",
						},
					}
				: {}),
			...(filters.category
				? {
						category: {
							contains: filters.category,
							mode: "insensitive",
						},
					}
				: {}),
			ticketPrice: {
				...(filters.minPrice !== undefined ? { gte: filters.minPrice.toString() } : {}),
				...(filters.maxPrice !== undefined ? { lte: filters.maxPrice.toString() } : {}),
			},
		},
		orderBy: {
			startsAt: "asc",
		},
	});
}

export async function updateEventService(eventId: string, input: UpdateEventInput) {
	const event = await prisma.event.findUnique({
		where: { id: eventId },
	});

	if (!event) {
		throw new AppError(404, "Event not found");
	}

	if (input.eventCode) {
		const existing = await prisma.event.findUnique({
			where: { eventCode: input.eventCode },
		});

		if (existing && existing.id !== eventId) {
			throw new AppError(409, "Event code already exists");
		}
	}

	const nextTotalSeats = input.totalSeats ?? event.totalSeats;
	const nextAvailableSeats = input.availableSeats ?? event.availableSeats;

	if (nextAvailableSeats > nextTotalSeats) {
		throw new AppError(400, "Available seats must be less than or equal to total seats");
	}

	return prisma.event.update({
		where: { id: eventId },
		data: {
			...(input.eventCode !== undefined ? { eventCode: input.eventCode } : {}),
			...(input.name !== undefined ? { name: input.name } : {}),
			...(input.venue !== undefined ? { venue: input.venue } : {}),
			...(input.category !== undefined ? { category: input.category } : {}),
			...(input.startsAt !== undefined ? { startsAt: input.startsAt } : {}),
			...(input.ticketPrice !== undefined ? { ticketPrice: input.ticketPrice.toString() } : {}),
			...(input.totalSeats !== undefined ? { totalSeats: input.totalSeats } : {}),
			...(input.availableSeats !== undefined ? { availableSeats: input.availableSeats } : {}),
		},
	});
}

export async function deleteEventService(eventId: string) {
	const event = await prisma.event.findUnique({
		where: { id: eventId },
		select: { id: true },
	});

	if (!event) {
		throw new AppError(404, "Event not found");
	}

	await prisma.event.delete({
		where: { id: eventId },
	});
}

export async function bookEventService(eventId: string, userId: string, tickets: number) {
	const event = await prisma.event.findUnique({
		where: { id: eventId },
	});

	if (!event) {
		throw new AppError(404, "Event not found");
	}

	if (event.startsAt.getTime() <= Date.now()) {
		throw new AppError(400, "Event time has already passed");
	}

	if (tickets > event.availableSeats) {
		throw new AppError(400, "Tickets must not exceed available seats");
	}

	const totalPrice = (Number(event.ticketPrice) * tickets).toFixed(2);

	const [, booking] = await prisma.$transaction([
		prisma.event.update({
			where: { id: eventId },
			data: {
				availableSeats: {
					decrement: tickets,
				},
			},
		}),
		prisma.booking.create({
			data: {
				userId,
				eventId,
				tickets,
				totalPrice,
			},
		}),
	]);

	return booking;
}
