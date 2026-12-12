import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { env } from "../config/env.js";

async function seedAdmin() {
	const adminEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
	const adminPassword = env.ADMIN_PASSWORD;

	if (!adminEmail || !adminPassword) {
		throw new Error(
			"ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment variables."
		);
	}

	const existingAdmin = await prisma.user.findUnique({
		where: { email: adminEmail },
	});

	if (existingAdmin) {
		console.log("Admin user already exists. Skipping seeding.");
		return;
	}

	const hashedPassword = await bcrypt.hash(adminPassword, 12);

	await prisma.user.create({
		data: {
			name: "Admin",
			email: adminEmail,
			password: hashedPassword,
			role: "ADMIN",
		},
	});

	console.log("Admin user seeded successfully.");
}

export default seedAdmin;
