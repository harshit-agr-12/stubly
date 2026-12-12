import express from 'express';
import cors from "cors"
import { errorMiddleware } from './common/errors/error.middleware.js';
import { corsOrigins } from './config/env.js';
import authRoutes from './modules/auth/auth.route.js';
import eventsRoutes from './modules/events/events.route.js';
import bookingsRoutes from './modules/bookings/bookings.route.js';

const app = express();

app.disable('x-powered-by');

app.use(express.json());

app.use(cors(corsOrigins.length > 0 ? { origin: corsOrigins } : undefined));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/bookings', bookingsRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// global error handler
app.use(errorMiddleware);

export default app;
