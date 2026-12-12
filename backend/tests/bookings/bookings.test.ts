import request from "supertest";
import { describe, it, expect } from "vitest";
import app from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";

function buildEventPayload(overrides?: Partial<Record<string, unknown>>) {
	return {
		eventCode: `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
		name: "Stubly Booking Event",
		venue: "Main Arena",
		category: "Music",
		startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
		ticketPrice: 250.5,
		totalSeats: 100,
		availableSeats: 100,
		...overrides,
	};
}

async function registerAndLogin(user: {
	name: string;
	email: string;
	password: string;
}) {
	await request(app).post("/api/auth/register").send(user);

	const login = await request(app).post("/api/auth/login").send({
		email: user.email,
		password: user.password,
	});

	return login.body.token as string;
}

async function registerAndLoginAdmin() {
	const user = {
		name: "Admin User",
		email: "admin.bookings@example.com",
		password: "SecurePass123",
	};

	const register = await request(app).post("/api/auth/register").send(user);

	await prisma.user.update({
		where: { id: register.body.user.id },
		data: { role: "ADMIN" },
	});

	const login = await request(app).post("/api/auth/login").send({
		email: user.email,
		password: user.password,
	});

	return login.body.token as string;
}

async function createEventAsAdmin(overrides?: Partial<Record<string, unknown>>) {
	const adminToken = await registerAndLoginAdmin();
	const payload = buildEventPayload(overrides);

	const res = await request(app)
		.post("/api/events")
		.set("Authorization", `Bearer ${adminToken}`)
		.send(payload);

	expect(res.status).toBe(201);
	return res.body.event ?? res.body;
}

describe("Bookings API - record and cancellation rules", () => {
	it("stores successful booking with user, event, tickets, total price, createdAt, and CONFIRMED status", async () => {
		const user = {
			name: "Booker One",
			email: "booker.one@example.com",
			password: "SecurePass123",
		};
		const userToken = await registerAndLogin(user);
		const event = await createEventAsAdmin({ ticketPrice: 199.99 });

		const bookRes = await request(app)
			.post(`/api/events/${event.id}/book`)
			.set("Authorization", `Bearer ${userToken}`)
			.send({ tickets: 3 });

		expect(bookRes.status).toBe(201);

		const bookingId = bookRes.body.booking?.id ?? bookRes.body.id;
		expect(bookingId).toBeDefined();

		const dbUser = await prisma.user.findUnique({ where: { email: user.email } });
		expect(dbUser).toBeTruthy();

		const booking = await prisma.booking.findUnique({
			where: { id: bookingId },
		});

		expect(booking).toBeTruthy();
		expect(booking?.userId).toBe(dbUser!.id);
		expect(booking?.eventId).toBe(event.id);
		expect(booking?.tickets).toBe(3);
		expect(Number(booking?.totalPrice)).toBeCloseTo(199.99 * 3, 2);
		expect(booking?.status).toBe("CONFIRMED");
		expect(booking?.createdAt).toBeInstanceOf(Date);
	});

	it("keeps totalPrice based on ticket price at booking time", async () => {
		const userToken = await registerAndLogin({
			name: "Booker Two",
			email: "booker.two@example.com",
			password: "SecurePass123",
		});

		const event = await createEventAsAdmin({ ticketPrice: 100.0 });

		const bookRes = await request(app)
			.post(`/api/events/${event.id}/book`)
			.set("Authorization", `Bearer ${userToken}`)
			.send({ tickets: 2 });

		expect(bookRes.status).toBe(201);
		const bookingId = bookRes.body.booking?.id ?? bookRes.body.id;

		await prisma.event.update({
			where: { id: event.id },
			data: { ticketPrice: "500.00" },
		});

		const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
		expect(Number(booking?.totalPrice)).toBeCloseTo(200.0, 2);
	});

	it("allows only booking owner to cancel before event start; marks CANCELLED and restores seats", async () => {
		const owner = {
			name: "Owner",
			email: "owner@example.com",
			password: "SecurePass123",
		};
		const other = {
			name: "Other",
			email: "other@example.com",
			password: "SecurePass123",
		};

		const ownerToken = await registerAndLogin(owner);
		const otherToken = await registerAndLogin(other);
		const event = await createEventAsAdmin({ availableSeats: 10, totalSeats: 10 });

		const bookRes = await request(app)
			.post(`/api/events/${event.id}/book`)
			.set("Authorization", `Bearer ${ownerToken}`)
			.send({ tickets: 4 });

		expect(bookRes.status).toBe(201);
		const bookingId = bookRes.body.booking?.id ?? bookRes.body.id;

		const afterBooking = await prisma.event.findUnique({ where: { id: event.id } });
		expect(afterBooking?.availableSeats).toBe(6);

		const nonOwnerCancel = await request(app)
			.post(`/api/bookings/${bookingId}/cancel`)
			.set("Authorization", `Bearer ${otherToken}`);

		expect(nonOwnerCancel.status).toBe(403);

		const ownerCancel = await request(app)
			.post(`/api/bookings/${bookingId}/cancel`)
			.set("Authorization", `Bearer ${ownerToken}`);

		expect(ownerCancel.status).toBe(200);

		const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
		expect(booking?.status).toBe("CANCELLED");

		const afterCancel = await prisma.event.findUnique({ where: { id: event.id } });
		expect(afterCancel?.availableSeats).toBe(10);
	});

	it("rejects cancellation after event starts", async () => {
		const userToken = await registerAndLogin({
			name: "Late Cancel User",
			email: "late.cancel@example.com",
			password: "SecurePass123",
		});

		const event = await createEventAsAdmin({
			startsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
			availableSeats: 20,
			totalSeats: 20,
		});

		const bookRes = await request(app)
			.post(`/api/events/${event.id}/book`)
			.set("Authorization", `Bearer ${userToken}`)
			.send({ tickets: 2 });

		expect(bookRes.status).toBe(201);
		const bookingId = bookRes.body.booking?.id ?? bookRes.body.id;

		await prisma.event.update({
			where: { id: event.id },
			data: { startsAt: new Date(Date.now() - 60 * 1000) },
		});

		const cancelRes = await request(app)
			.post(`/api/bookings/${bookingId}/cancel`)
			.set("Authorization", `Bearer ${userToken}`);

		expect(cancelRes.status).toBe(400);
		expect(cancelRes.body).toHaveProperty("message");

		const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
		expect(booking?.status).toBe("CONFIRMED");
	});

	it("rejects cancelling the same booking twice", async () => {
		const userToken = await registerAndLogin({
			name: "Double Cancel User",
			email: "double.cancel@example.com",
			password: "SecurePass123",
		});

		const event = await createEventAsAdmin({ availableSeats: 15, totalSeats: 15 });

		const bookRes = await request(app)
			.post(`/api/events/${event.id}/book`)
			.set("Authorization", `Bearer ${userToken}`)
			.send({ tickets: 5 });

		expect(bookRes.status).toBe(201);
		const bookingId = bookRes.body.booking?.id ?? bookRes.body.id;

		const firstCancel = await request(app)
			.post(`/api/bookings/${bookingId}/cancel`)
			.set("Authorization", `Bearer ${userToken}`);
		expect(firstCancel.status).toBe(200);

		const secondCancel = await request(app)
			.post(`/api/bookings/${bookingId}/cancel`)
			.set("Authorization", `Bearer ${userToken}`);

		expect(secondCancel.status).toBe(400);
		expect(secondCancel.body).toHaveProperty("message");

		const eventAfter = await prisma.event.findUnique({ where: { id: event.id } });
		expect(eventAfter?.availableSeats).toBe(15);
	});

	it("allows exactly one concurrent booking when only one ticket remains", async () => {
		const firstToken = await registerAndLogin({
			name: "Concurrent Booker One",
			email: "concurrent.one@example.com",
			password: "SecurePass123",
		});

		const secondToken = await registerAndLogin({
			name: "Concurrent Booker Two",
			email: "concurrent.two@example.com",
			password: "SecurePass123",
		});

		const event = await createEventAsAdmin({
			availableSeats: 1,
			totalSeats: 1,
			ticketPrice: 175.25,
		});

		const responses = await Promise.all([
			request(app)
				.post(`/api/events/${event.id}/book`)
				.set("Authorization", `Bearer ${firstToken}`)
				.send({ tickets: 1 }),
			request(app)
				.post(`/api/events/${event.id}/book`)
				.set("Authorization", `Bearer ${secondToken}`)
				.send({ tickets: 1 }),
		]);

		const successfulResponses = responses.filter((response) => response.status === 201);
		const rejectedResponses = responses.filter((response) => response.status === 400);

		expect(successfulResponses).toHaveLength(1);
		expect(rejectedResponses).toHaveLength(1);

		const freshEvent = await prisma.event.findUniqueOrThrow({
			where: { id: event.id },
		});
		expect(freshEvent.availableSeats).toBe(0);

		const confirmedBookings = await prisma.booking.count({
			where: {
				eventId: event.id,
				status: "CONFIRMED",
			},
		});
		expect(confirmedBookings).toBe(1);
	}, 15000);

	it("restores seats exactly once when cancelling a booking; repeated cancellation does not increase availability", async () => {
		const userToken = await registerAndLogin({
			name: "Double Cancel User",
			email: "double.cancel@example.com",
			password: "SecurePass123",
		});

		const event = await createEventAsAdmin({ availableSeats: 15, totalSeats: 15 });

		const bookRes = await request(app)
			.post(`/api/events/${event.id}/book`)
			.set("Authorization", `Bearer ${userToken}`)
			.send({ tickets: 5 });

		expect(bookRes.status).toBe(201);
		const bookingId = bookRes.body.booking?.id ?? bookRes.body.id;

		const afterBooking = await prisma.event.findUniqueOrThrow({
			where: { id: event.id },
		});
		expect(afterBooking.availableSeats).toBe(10);

		const firstCancel = await request(app)
			.post(`/api/bookings/${bookingId}/cancel`)
			.set("Authorization", `Bearer ${userToken}`);

		expect(firstCancel.status).toBe(200);

		const bookingAfterFirstCancel = await prisma.booking.findUniqueOrThrow({
			where: { id: bookingId },
		});
		expect(bookingAfterFirstCancel.status).toBe("CANCELLED");

		const eventAfterFirstCancel = await prisma.event.findUniqueOrThrow({
			where: { id: event.id },
		});
		expect(eventAfterFirstCancel.availableSeats).toBe(15);

		const secondCancel = await request(app)
			.post(`/api/bookings/${bookingId}/cancel`)
			.set("Authorization", `Bearer ${userToken}`);

		expect(secondCancel.status).toBe(400);
		expect(secondCancel.body).toHaveProperty("message");

		const bookingAfterSecondCancel = await prisma.booking.findUniqueOrThrow({
			where: { id: bookingId },
		});
		expect(bookingAfterSecondCancel.status).toBe("CANCELLED");

		const eventAfterSecondCancel = await prisma.event.findUniqueOrThrow({
			where: { id: event.id },
		});
		expect(eventAfterSecondCancel.availableSeats).toBe(15);
	});

	it("allows exactly one of two concurrent cancellations and restores seats once", async () => {
		const userToken = await registerAndLogin({
			name: "Concurrent Cancel User",
			email: "concurrent.cancel@example.com",
			password: "SecurePass123",
		});

		const event = await createEventAsAdmin({ availableSeats: 10, totalSeats: 10 });

		const bookRes = await request(app)
			.post(`/api/events/${event.id}/book`)
			.set("Authorization", `Bearer ${userToken}`)
			.send({ tickets: 10 });

		expect(bookRes.status).toBe(201);
		const bookingId = bookRes.body.booking?.id ?? bookRes.body.id;

		const responses = await Promise.all([
			request(app)
				.post(`/api/bookings/${bookingId}/cancel`)
				.set("Authorization", `Bearer ${userToken}`),
			request(app)
				.post(`/api/bookings/${bookingId}/cancel`)
				.set("Authorization", `Bearer ${userToken}`),
		]);

		const successfulResponses = responses.filter((response) => response.status === 200);
		const rejectedResponses = responses.filter((response) => response.status === 400);

		expect(successfulResponses).toHaveLength(1);
		expect(rejectedResponses).toHaveLength(1);

		const freshEvent = await prisma.event.findUniqueOrThrow({
			where: { id: event.id },
		});
		expect(freshEvent.availableSeats).toBe(10);

		const freshBooking = await prisma.booking.findUniqueOrThrow({
			where: { id: bookingId },
		});
		expect(freshBooking.status).toBe("CANCELLED");
	}, 15000);

	it("rejects cancelling an invalid booking id with a 400", async () => {
		const userToken = await registerAndLogin({
			name: "Invalid Cancel User",
			email: "invalid.cancel@example.com",
			password: "SecurePass123",
		});

		const response = await request(app)
			.post("/api/bookings/not-a-uuid/cancel")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(400);
		expect(response.body.message).toMatch(/invalid id/i);
	});
});
