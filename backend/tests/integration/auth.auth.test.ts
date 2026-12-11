import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const prismaMocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  create: vi.fn(),
}));

vi.mock("../../src/lib/prisma.js", () => ({
  prisma: {
    user: {
      findUnique: prismaMocks.findUnique,
      create: prismaMocks.create,
    },
  },
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn(async (password: string) => `hashed:${password}`),
    compare: vi.fn(async (password: string, hashedPassword: string) =>
      hashedPassword === `hashed:${password}`
    ),
  },
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: vi.fn(() => "test-token"),
  },
}));

import app from "../../src/app.js";

describe("Auth endpoints", () => {
  beforeEach(() => {
    prismaMocks.findUnique.mockReset();
    prismaMocks.create.mockReset();
  });

  describe("POST /auth/register", () => {
    it("registers a new user", async () => {
      prismaMocks.findUnique.mockResolvedValue(null);
      prismaMocks.create.mockResolvedValue({
        id: "user-1",
        name: "Vasu",
        email: "vasu@example.com",
        role: "USER",
      });

      const response = await request(app).post("/auth/register").send({
        name: "Vasu",
        email: "vasu@example.com",
        password: "SecurePass123",
      });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        message: "User registered successfully",
        user: {
          id: "user-1",
          name: "Vasu",
          email: "vasu@example.com",
          role: "USER",
        },
      });
      expect(prismaMocks.findUnique).toHaveBeenCalledWith({
        where: { email: "vasu@example.com" },
      });
    });

    it("rejects an existing user", async () => {
      prismaMocks.findUnique.mockResolvedValue({
        id: "existing-user",
        email: "vasu@example.com",
      });

      const response = await request(app).post("/auth/register").send({
        name: "Vasu",
        email: "vasu@example.com",
        password: "SecurePass123",
      });

      expect(response.status).toBe(409);
      expect(response.body.message).toContain("already exists");
      expect(prismaMocks.create).not.toHaveBeenCalled();
    });

    it("rejects an invalid email", async () => {
      const response = await request(app).post("/auth/register").send({
        name: "Vasu",
        email: "not-an-email",
        password: "SecurePass123",
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("rejects a password shorter than 8 characters", async () => {
      const response = await request(app).post("/auth/register").send({
        name: "Vasu",
        email: "vasu@example.com",
        password: "short",
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain("8 characters");
    });

    it("allows exactly 8 characters and preserves email uniqueness", async () => {
      prismaMocks.findUnique.mockResolvedValue(null);
      prismaMocks.create.mockResolvedValue({
        id: "user-2",
        name: "Vasu",
        email: "unique@example.com",
        role: "USER",
      });

      const response = await request(app).post("/auth/register").send({
        name: "Vasu",
        email: "unique@example.com",
        password: "12345678",
      });

      expect(response.status).toBe(201);
      expect(prismaMocks.findUnique).toHaveBeenCalledWith({
        where: { email: "unique@example.com" },
      });
    });

    it("rejects an email constraint race as a duplicate", async () => {
      prismaMocks.findUnique.mockResolvedValue(null);
      prismaMocks.create.mockRejectedValue({ code: "P2002" });

      const response = await request(app).post("/auth/register").send({
        name: "Vasu",
        email: "vasu@example.com",
        password: "SecurePass123",
      });

      expect(response.status).toBe(409);
      expect(response.body.message).toContain("already exists");
    });
  });

  describe("POST /auth/login", () => {
    it("logs in a user with valid credentials", async () => {
      prismaMocks.findUnique.mockResolvedValue({
        id: "user-1",
        name: "Vasu",
        email: "vasu@example.com",
        password: "hashed:SecurePass123",
        role: "USER",
      });

      const response = await request(app).post("/auth/login").send({
        email: "vasu@example.com",
        password: "SecurePass123",
      });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("User logged in successfully");
      expect(response.body.token).toBe("test-token");
    });

    it("rejects an unknown email", async () => {
      prismaMocks.findUnique.mockResolvedValue(null);

      const response = await request(app).post("/auth/login").send({
        email: "missing@example.com",
        password: "SecurePass123",
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("Invalid email or password");
    });

    it("rejects an incorrect password", async () => {
      prismaMocks.findUnique.mockResolvedValue({
        id: "user-1",
        name: "Vasu",
        email: "vasu@example.com",
        password: "hashed:DifferentPass123",
        role: "USER",
      });

      const response = await request(app).post("/auth/login").send({
        email: "vasu@example.com",
        password: "SecurePass123",
      });

      expect(response.status).toBe(401);
      expect(response.body.message).toContain("Invalid email or password");
    });

    it("rejects invalid login input", async () => {
      const response = await request(app).post("/auth/login").send({
        email: "invalid-email",
        password: "short",
      });

      expect(response.status).toBe(400);
    });
  });
});
