import express from "express";
import { AppError } from "../../common/errors/AppError.js";
import { authMiddleware } from "../../common/middleware/auth.middleware.js";
import { prisma } from "../../lib/prisma.js";

const { Router } = express;
const router = Router();

router.post("/", async (req, res) => {
	const {
		eventCode,
		name,
		venue,
		category,
		startsAt,
		ticketPrice,
		totalSeats,
		availableSeats,
	} = req.body as {
		eventCode: string;
		name: string;
		venue: string;
		category: string;
		startsAt: string;
		ticketPrice: number;
		totalSeats: number;
		availableSeats: number;
	};

	const existing = await prisma.event.findUnique({
		where: { eventCode },
	});

	if (existing) {
		throw new AppError(409, "Event code already exists");
	}

	const created = await prisma.event.create({
		data: {
			eventCode,
			name,
			venue,
			category,
			startsAt: new Date(startsAt),
			ticketPrice: ticketPrice.toString(),
			totalSeats,
			availableSeats,
		},
	});

	return res.status(201).json({
		message: "Event created successfully",
		event: created,
	});
});

router.put("/:id", async (req, res) => {
	const { id } = req.params;
	const { eventCode } = req.body as { eventCode?: string };

	if (eventCode) {
		const existing = await prisma.event.findUnique({
			where: { eventCode },
		});

		if (existing && existing.id !== id) {
			throw new AppError(409, "Event code already exists");
		}
	}

	const updated = await prisma.event.update({
		where: { id },
		data: {
			...(eventCode ? { eventCode } : {}),
		},
	});

	return res.status(200).json({
		message: "Event updated successfully",
		event: updated,
	});
});

router.post("/:id/book", authMiddleware, async (req, res) => {
	const { id: eventId } = req.params;
	const { tickets } = req.body as { tickets: number };

	if (!Number.isInteger(tickets)) {
		throw new AppError(400, "Tickets must be a whole number");
	}

	if (tickets < 1) {
		throw new AppError(400, "Tickets must be at least 1");
	}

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

	if (!req.user) {
		throw new AppError(401, "Unauthorized");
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
				userId: req.user.id,
				eventId,
				tickets,
				totalPrice,
			},
		}),
	]);

	return res.status(201).json({
		message: "Booking created successfully",
		booking,
	});
});

export default router;