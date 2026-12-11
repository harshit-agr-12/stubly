import express from "express";
const { Router } = express;
import { registerSchema } from "./auth.validation.js";
// import { registerController } from "./auth.controller.js";

const router = Router();

// router.post("/register", registerController); 

// router.post("/login", loginController);

export default router;