import { Request, Response } from "express";
import { AppError } from "../../common/errors/AppError.js";
import {
	bookEventSchema,
	createEventSchema,
	searchEventsSchema,
	updateEventSchema,
} from "./events.validation.js";
import {
	bookEventService,
	createEventService,
	deleteEventService,
	getUpcomingEventsService,
	searchEventsService,
	updateEventService,
	addSeatsToEventService
} from "./events.service.js";

function ensureAdmin(req: Request) {
	if (!req.user) {
		throw new AppError(401, "Unauthorized");
	}

	if (req.user.role !== "ADMIN") {
		throw new AppError(403, "Forbidden: admin access required");
	}
}

function getIdParam(req: Request): string {
	const { id } = req.params;

	if (typeof id !== "string") {
		throw new AppError(400, "Invalid event id");
	}

	return id;
}

export const createEventController = async (req: Request, res: Response) => {
	ensureAdmin(req);

	const validationResult = createEventSchema.safeParse(req.body);

	if (!validationResult.success) {
		throw new AppError(400, `Validation failed: ${validationResult.error.message}`);
	}

	const event = await createEventService(validationResult.data);

	return res.status(201).json({
		message: "Event created successfully",
		event,
	});
};

export const getUpcomingEventsController = async (_req: Request, res: Response) => {
	const events = await getUpcomingEventsService();

	return res.status(200).json({
		message: "Upcoming events fetched successfully",
		events,
	});
};

export const searchEventsController = async (req: Request, res: Response) => {
	const validationResult = searchEventsSchema.safeParse(req.query);

	if (!validationResult.success) {
		throw new AppError(400, `Validation failed: ${validationResult.error.message}`);
	}

	const events = await searchEventsService(validationResult.data);

	return res.status(200).json({
		message: "Events search completed",
		events,
	});
};

export const updateEventController = async (req: Request, res: Response) => {
	ensureAdmin(req);

	const validationResult = updateEventSchema.safeParse(req.body);

	if (!validationResult.success) {
		throw new AppError(400, `Validation failed: ${validationResult.error.message}`);
	}

	const event = await updateEventService(getIdParam(req), validationResult.data);

	return res.status(200).json({
		message: "Event updated successfully",
		event,
	});
};

export const deleteEventController = async (req: Request, res: Response) => {
	ensureAdmin(req);

	await deleteEventService(getIdParam(req));

	return res.status(200).json({
		message: "Event deleted successfully",
	});
};

export const bookEventController = async (req: Request, res: Response) => {
	if (!req.user) {
		throw new AppError(401, "Unauthorized");
	}

	const validationResult = bookEventSchema.safeParse(req.body);

	if (!validationResult.success) {
		throw new AppError(400, `Validation failed: ${validationResult.error.message}`);
	}

	const booking = await bookEventService(
		getIdParam(req),
		req.user.id,
		validationResult.data.tickets
	);

	return res.status(201).json({
		message: "Booking created successfully",
		booking,
	});
};


export const addSeatsToEventController = async (req: Request, res: Response) => {
	ensureAdmin(req);

	const { seats } = req.body;

	if (typeof seats !== "number" || seats <= 0) {
		throw new AppError(400, "Invalid number of seats");
	}

	const event = await addSeatsToEventService(getIdParam(req), seats);

	return res.status(200).json({
		message: "Seats added successfully",
		event,
	});
};
