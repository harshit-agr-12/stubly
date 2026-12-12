import express from "express";
import {
  bookEventController,
  createEventController,
  deleteEventController,
  getUpcomingEventsController,
  searchEventsController,
  updateEventController,
  addSeatsToEventController
} from "./events.controller.js";
import { authMiddleware } from "../../common/middleware/auth.middleware.js";

const { Router } = express;
const router = Router();

router.post("/", authMiddleware, createEventController);
router.get("/", getUpcomingEventsController);
router.get("/search", searchEventsController);
router.put("/:id", authMiddleware, updateEventController);
router.delete("/:id", authMiddleware, deleteEventController);
router.post("/:id/book", authMiddleware, bookEventController);
router.post("/:id/add-seats", authMiddleware, addSeatsToEventController);

export default router;