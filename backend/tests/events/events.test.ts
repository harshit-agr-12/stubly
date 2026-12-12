import { describe, expect, it } from "vitest";
import request from "supertest";

import app from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";

function buildEventPayload(overrides?: Partial<Record<string, unknown>>) {
  return {
    eventCode: "EVT-2026-001",
    name: "Stubly Music Night",
    venue: "City Hall",
    category: "Music",
    startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 499.99,
    totalSeats: 200,
    availableSeats: 200,
    ...overrides,
  };
}

async function registerAndLogin() {
  const user = {
    name: "Booker",
    email: "booker@example.com",
    password: "SecurePass123",
  };

  await request(app).post("/api/auth/register").send(user);

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({ email: user.email, password: user.password });

  return loginResponse.body.token as string;
}

async function registerAndLoginAdmin() {
  const user = {
    name: "Admin User",
    email: "admin@example.com",
    password: "SecurePass123",
  };

  const registerResponse = await request(app).post("/api/auth/register").send(user);

  await prisma.user.update({
    where: { id: registerResponse.body.user.id },
    data: { role: "ADMIN" },
  });

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({ email: user.email, password: user.password });

  return loginResponse.body.token as string;
}

describe("Events API - TDD business rules", () => {
  it("rejects event creation when availableSeats is zero, negative, or greater than totalSeats", async () => {
    const adminToken = await registerAndLoginAdmin();

    const cases = [
      {
        eventCode: "EVT-SEATS-000",
        availableSeats: 0,
        totalSeats: 100,
        expectedMessage: /available seats.*at least 1/i,
      },
      {
        eventCode: "EVT-SEATS-NEG",
        availableSeats: -5,
        totalSeats: 100,
        expectedMessage: /available seats.*negative/i,
      },
      {
        eventCode: "EVT-SEATS-OVER",
        availableSeats: 101,
        totalSeats: 100,
        expectedMessage: /less than or equal to total seats/i,
      },
    ];

    for (const testCase of cases) {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(
          buildEventPayload({
            eventCode: testCase.eventCode,
            totalSeats: testCase.totalSeats,
            availableSeats: testCase.availableSeats,
          })
        );

      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(testCase.expectedMessage);
    }

    const createdCount = await prisma.event.count({
      where: {
        eventCode: {
          in: cases.map((item) => item.eventCode),
        },
      },
    });

    expect(createdCount).toBe(0);
  });

  it("rejects creating two events with the same eventCode", async () => {
    const adminToken = await registerAndLoginAdmin();
    const payload = buildEventPayload();

    const firstCreate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);
    expect(firstCreate.status).toBe(201);

    const duplicateCreate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);

    expect(duplicateCreate.status).toBe(409);
    expect(duplicateCreate.body).toHaveProperty(
      "message",
      "Event code already exists"
    );
  });

  it("rejects updating an event to an existing eventCode", async () => {
    const adminToken = await registerAndLoginAdmin();
    const firstEvent = await prisma.event.create({
      data: {
        eventCode: "EVT-UNIQUE-001",
        name: "Event One",
        venue: "Venue One",
        category: "Tech",
        startsAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
        ticketPrice: "100.00",
        totalSeats: 100,
        availableSeats: 100,
      },
    });

    const secondEvent = await prisma.event.create({
      data: {
        eventCode: "EVT-UNIQUE-002",
        name: "Event Two",
        venue: "Venue Two",
        category: "Business",
        startsAt: new Date(Date.now() + 96 * 60 * 60 * 1000),
        ticketPrice: "150.00",
        totalSeats: 100,
        availableSeats: 100,
      },
    });

    const response = await request(app)
      .put(`/api/events/${secondEvent.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventCode: firstEvent.eventCode });

    expect(response.status).toBe(409);
    expect(response.body).toHaveProperty("message", "Event code already exists");
  });

  it("rejects non-integer ticket counts and does not change availableSeats", async () => {
    const token = await registerAndLogin();

    const event = await prisma.event.create({
      data: {
        eventCode: "EVT-TICKET-001",
        name: "Validation Event",
        venue: "Hall A",
        category: "Workshop",
        startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
        ticketPrice: "250.00",
        totalSeats: 50,
        availableSeats: 50,
      },
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1.5 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/whole number/i);

    const freshEvent = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });

    expect(freshEvent.availableSeats).toBe(50);
  });

  it("rejects ticket counts below 1 or above available seats and does not change availableSeats", async () => {
    const token = await registerAndLogin();

    const event = await prisma.event.create({
      data: {
        eventCode: "EVT-TICKET-002",
        name: "Capacity Event",
        venue: "Hall B",
        category: "Conference",
        startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
        ticketPrice: "300.00",
        totalSeats: 10,
        availableSeats: 10,
      },
    });

    const zeroTicketsResponse = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 0 });

    expect(zeroTicketsResponse.status).toBe(400);
    expect(zeroTicketsResponse.body.message).toMatch(/at least 1/i);

    const tooManyTicketsResponse = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 11 });

    expect(tooManyTicketsResponse.status).toBe(400);
    expect(tooManyTicketsResponse.body.message).toMatch(/must not exceed.*available/i);

    const freshEvent = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });

    expect(freshEvent.availableSeats).toBe(10);
  });

  it("rejects booking events in the past", async () => {
    const token = await registerAndLogin();

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: "EVT-PAST-001",
        name: "Past Event",
        venue: "Old Hall",
        category: "History",
        startsAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        ticketPrice: "120.00",
        totalSeats: 80,
        availableSeats: 80,
      },
    });

    const response = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/already passed|past/i);

    const freshEvent = await prisma.event.findUniqueOrThrow({
      where: { id: pastEvent.id },
    });

    expect(freshEvent.availableSeats).toBe(80);
  });

  it("rejects deleting an event that has a confirmed booking", async () => {
    const adminToken = await registerAndLoginAdmin();

    const user = await prisma.user.create({
      data: {
        name: "Confirmed Booker",
        email: "confirmed.booker@example.com",
        password: "hashed-password",
      },
    });

    const event = await prisma.event.create({
      data: {
        eventCode: "EVT-ACTIVE-DELETE",
        name: "Active Booking Event",
        venue: "Hall Active",
        category: "Conference",
        startsAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
        ticketPrice: "200.00",
        totalSeats: 50,
        availableSeats: 49,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 1,
        totalPrice: "200.00",
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/active bookings/i);

    const freshEvent = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(freshEvent.deletedAt).toBeNull();

    const freshBooking = await prisma.booking.findUniqueOrThrow({
      where: { id: booking.id },
    });
    expect(freshBooking.status).toBe("CONFIRMED");
  });

  it("soft deletes an event when only cancelled bookings remain", async () => {
    const adminToken = await registerAndLoginAdmin();

    const user = await prisma.user.create({
      data: {
        name: "Cancelled Booker",
        email: "cancelled.booker@example.com",
        password: "hashed-password",
      },
    });

    const event = await prisma.event.create({
      data: {
        eventCode: "EVT-CANCELLED-DELETE",
        name: "Cancelled Booking Event",
        venue: "Hall Cancelled",
        category: "Music",
        startsAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
        ticketPrice: "150.00",
        totalSeats: 50,
        availableSeats: 50,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: "300.00",
        status: "CANCELLED",
      },
    });

    const beforeDelete = Date.now();
    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);

    const freshEvent = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(freshEvent.deletedAt).not.toBeNull();
    expect(freshEvent.deletedAt!.getTime()).toBeGreaterThanOrEqual(beforeDelete);

    const preservedBooking = await prisma.booking.findUniqueOrThrow({
      where: { id: booking.id },
      include: { event: true },
    });
    expect(preservedBooking.status).toBe("CANCELLED");
    expect(preservedBooking.event.id).toBe(event.id);
  });

  it("rejects invalid event ids with a 400 before hitting the database", async () => {
    const token = await registerAndLogin();

    const response = await request(app)
      .post("/api/events/not-a-uuid/book")
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/invalid id/i);
  });

  it("rejects non-integer seat additions without changing availability", async () => {
    const adminToken = await registerAndLoginAdmin();

    const event = await prisma.event.create({
      data: {
        eventCode: "EVT-ADD-SEATS-001",
        name: "Add Seats Event",
        venue: "Hall Seats",
        category: "Workshop",
        startsAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
        ticketPrice: "100.00",
        totalSeats: 10,
        availableSeats: 8,
      },
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 1.5 });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/whole number/i);

    const freshEvent = await prisma.event.findUniqueOrThrow({
      where: { id: event.id },
    });
    expect(freshEvent.totalSeats).toBe(10);
    expect(freshEvent.availableSeats).toBe(8);
  });

  it("rejects event creation from a non-admin user", async () => {
    const token = await registerAndLogin();

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(buildEventPayload());

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/admin access required/i);
  });
});
