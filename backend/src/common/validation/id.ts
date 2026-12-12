import type { Request } from "express";
import * as z from "zod";
import { AppError } from "../errors/AppError.js";

const idSchema = z.string().uuid("Invalid id");

export function getIdParam(req: Request): string {
	const result = idSchema.safeParse(req.params.id);

	if (!result.success) {
		throw new AppError(400, "Invalid id");
	}

	return result.data;
}
