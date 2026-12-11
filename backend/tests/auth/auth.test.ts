import {  describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import {prisma } from "../../src/lib/prisma.js";

import app from "../../src/app.js";

const testUser = {
  name: "Test User",
  email: "test@example.com",
  password: "SecurePass123",
};

describe("Auth API", () => {
  //delete many is already being called in setup.ts before each test, so no need to delete here again
  it("should register a new user", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(testUser);

    expect(response.status).toBe(201);
    // expect(response.body).toHaveProperty("id");
    expect(response.body.user).toHaveProperty("name", testUser.name);
    expect(response.body.user).toHaveProperty("email", testUser.email);
  });

  it("should not register a user with an existing email", async () => {
    // First, register the user
    await request(app).post("/api/auth/register").send(testUser);

    // Try to register again with the same email
    const response = await request(app)
      .post("/api/auth/register")
      .send(testUser);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty(
      "message",
      "Email already in use"
    );
  });

  it("should login a registered user", async () => {
    // First, register the user
    await request(app).post("/api/auth/register").send(testUser);

    // Now, attempt to login
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: testUser.password });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("token");
  });

  it("should not login with incorrect password", async () => {
    // First, register the user
    await request(app).post("/api/auth/register").send(testUser);

    // Now, attempt to login with wrong password
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: "WrongPassword" });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty(
      "message",
      "Invalid email or password"
    );
  });
});