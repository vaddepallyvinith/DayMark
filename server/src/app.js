import express from 'express';
import cors from 'cors';
import tasksRouter from './routes/tasks.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

// Allow browser requests from the configured frontend or local Vite addresses.
app.use(cors({
  origin: process.env.CLIENT_ORIGIN
    || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/,
}));

// Read JSON request bodies, with a small size limit for safety.
app.use(express.json({ limit: '20kb' }));

// A simple endpoint that confirms the API is running.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'daymark-api' });
});

// All task operations begin with /api/tasks.
app.use('/api/tasks', tasksRouter);

// Handle unknown routes and unexpected server errors consistently.
app.use(notFound);
app.use(errorHandler);

export default app;
