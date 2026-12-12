import express from 'express';
import { errorMiddleware } from './common/errors/error.middleware.js';
import authRoutes from './modules/auth/auth.route.js';
import eventsRoutes from './modules/events/events.route.js';
import bookingsRoutes from './modules/bookings/bookings.route.js';
import cors from "cors"

const app = express();

app.use(express.json());

app.use(cors());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/bookings', bookingsRoutes);

// global error handler
app.use(errorMiddleware);

export default app;