import { Request, Response } from "express";
import { registerSchema, loginSchema } from "./auth.validation.js";
import { AppError } from "../../common/errors/AppError.js";
import { loginUser, registerUser } from "./auth.service.js";

export const registerController = async (req: Request, res: Response) => {
  const validationResult = registerSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw new AppError(
      400,
      `Validation failed: ${validationResult.error.message}`,
      validationResult.error.flatten()
    );
  }

  const user = await registerUser(validationResult.data);

  return res.status(201).json({
    message: "User registered successfully",
    user,
  });
};

export const loginController = async (req: Request, res: Response) => {
  const validationResult = loginSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw new AppError(
      400,
      `Validation failed: ${validationResult.error.message}`,
      validationResult.error.flatten()
    );
  }

  const result = await loginUser(validationResult.data);

  return res.status(200).json({
    message: "User logged in successfully",
    token: result.token,
    user: result.user,
  });
};
