import { describe, it, expect } from "vitest";
import { registerSchema , loginSchema } from "../../../src/modules/auth/auth.validation.js";

describe("Register validation", () => {
  it("should accept valid registration data", () => {
    const result = registerSchema.safeParse({
      name: "Vasu",
      email: "vasu@example.com",
      password: "SecurePass123",
    });

    expect(result.success).toBe(true);
  });

  it("should reject missing name", () => {
    const result = registerSchema.safeParse({
      email: "vasu@example.com",
      password: "SecurePass123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Vasu",
      email: "invalid-email",
      password: "SecurePass123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "Vasu",
      email: "vasu@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });

  it("should reject empty input", () => {
    const result = registerSchema.safeParse({});

    expect(result.success).toBe(false);
  });
});


describe("Login validation", () => {
  it("should accept valid login data", () => {
    const result = loginSchema.safeParse({
      email: "vasu@example.com",
      password: "SecurePass123",
    });

    expect(result.success).toBe(true);
  });

  it("should reject missing email", () => {
    const result = loginSchema.safeParse({
      password: "SecurePass123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid email", () => {
    const result = loginSchema.safeParse({
      email: "invalid-email",
      password: "SecurePass123",
    });

    expect(result.success).toBe(false);
  });

  it("should reject password shorter than 8 characters", () => {
    const result = loginSchema.safeParse({
      email: "vasu@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });

  it("should reject empty input", () => {
    const result = loginSchema.safeParse({});

    expect(result.success).toBe(false);
  });
});