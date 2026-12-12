import "dotenv/config";
import * as z from "zod";

const envSchema = z.object({
	NODE_ENV: z.string().default("development"),
	PORT: z.coerce.number().int().positive().default(3000),
	DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
	JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
	JWT_EXPIRES_IN: z.string().min(1).default("7d"),
	CORS_ORIGIN: z.string().optional(),
	ADMIN_EMAIL: z.string().email("ADMIN_EMAIL must be a valid email").optional(),
	ADMIN_PASSWORD: z
		.string()
		.min(8, "ADMIN_PASSWORD must be at least 8 characters")
		.optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
	console.error(
		"Invalid environment configuration:",
		parsed.error.flatten().fieldErrors
	);
	throw new Error("Invalid environment configuration");
}

export const env = parsed.data;

export const corsOrigins = env.CORS_ORIGIN
	? env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
	: [];
