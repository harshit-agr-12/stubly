import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { env } from "../../config/env.js";

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.headers.authorization;

	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		return res.status(401).json({ message: "Authorization header missing or malformed" });
	}

	const token = authHeader.slice("Bearer ".length).trim();

	if (!token) {
		return res.status(401).json({ message: "Token missing" });
	}

	try {
		const decoded = jwt.verify(token, env.JWT_SECRET);

		if (
			typeof decoded === "string" ||
			typeof decoded.userId !== "string" ||
			typeof decoded.role !== "string"
		) {
			return res.status(401).json({ message: "Invalid token" });
		}

		req.user = {
			id: decoded.userId,
			role: decoded.role,
		};

		next();
	} catch (error) {
		return res.status(401).json({ message: "Invalid or expired token" });
	}
}
