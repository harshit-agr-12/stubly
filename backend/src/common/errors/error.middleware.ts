import { Request, Response, NextFunction } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "./AppError.js";

function mapPrismaError(error: Prisma.PrismaClientKnownRequestError) {
	switch (error.code) {
		case "P2002":
			return { status: 409, message: "A record with this value already exists" };
		case "P2003":
			return { status: 409, message: "Operation violates a related record constraint" };
		case "P2023":
			return { status: 400, message: "Invalid identifier" };
		case "P2025":
			return { status: 404, message: "Resource not found" };
		default:
			return { status: 500, message: "Internal server error" };
	}
}

export function errorMiddleware(
	err: Error,
	req: Request,
	res: Response,
	next: NextFunction
) {
	if (res.headersSent) {
		return next(err);
	}

	if (err instanceof AppError) {
		return res.status(err.statusCode).json({
			success: false,
			message: err.message,
			...(err.details !== undefined ? { errors: err.details } : {}),
		});
	}

	if (err instanceof Prisma.PrismaClientKnownRequestError) {
		const { status, message } = mapPrismaError(err);

		if (status === 500) {
			console.error(err);
		}

		return res.status(status).json({
			success: false,
			message,
		});
	}

	if (err instanceof SyntaxError && "body" in err) {
		return res.status(400).json({
			success: false,
			message: "Invalid JSON payload",
		});
	}

	// unexpected errors
	console.error(err);

	return res.status(500).json({
		success: false,
		message: "Internal server error",
	});
}
