import { Request, Response } from "express";
import { registerSchema } from "./auth.validation.js";
export const registerController = async (req : Request, res : Response) => {
  try {
    const { name, email, password } = req.body;

    // Validate the request body using the registerSchema
    const validationResult = registerSchema.safeParse({ name, email, password });

    if (!validationResult.success) {
      return res.status(400).json({ error: validationResult.error.issues.map((issue) => issue.message) });
    }

    // Proceed with registration logic (e.g., save user to database)
    // For demonstration, we'll just return a success message
    return res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Error in registerController:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};