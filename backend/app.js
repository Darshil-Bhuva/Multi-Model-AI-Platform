import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import healthRoutes from './routes/health.routes.js';
import stripeRoutes from './routes/stripe.routes.js';
import subscriptionRoutes from './routes/subscription.routes.js';
import promptRoutes from './routes/prompt.routes.js';

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(cookieParser());

// Stripe Webhook (Raw body)
app.use('/api/subscription', stripeRoutes);

// JSON Parsing for other routes
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/prompt', promptRoutes);

// Root Route
app.get("/", (req, res) => {
  res.send("Multi-Model AI Platform API is running...");
});

export default app;
