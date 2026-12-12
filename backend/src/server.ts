import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import seedAdmin from "./scripts/seedAdmin.js";

async function bootstrap() {
	await seedAdmin();

	const server = app.listen(env.PORT, () => {
		console.log(`Server is running on port ${env.PORT}`);
	});

	const shutdown = (signal: string) => {
		console.log(`${signal} received. Shutting down gracefully.`);

		server.close(async () => {
			await prisma.$disconnect();
			process.exit(0);
		});
	};

	process.on("SIGINT", () => shutdown("SIGINT"));
	process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch(async (error) => {
	console.error("Failed to start server:", error);
	await prisma.$disconnect();
	process.exit(1);
});
