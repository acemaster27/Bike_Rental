import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { globalErrorHandler } from './utils/errors.js';
import { startScheduler } from './jobs/scheduler.js';

// Route imports
import authRoutes from './routes/auth.js';
import customerRoutes from './routes/customer.js';
import employeeRoutes from './routes/employee.js';
import ownerRoutes from './routes/owner.js';
import webhookRoutes from './routes/webhooks.js';

const app = express();

// ─── Webhook route MUST come before json body parser ────────────────
// Stripe requires raw body for signature verification
app.use('/api/webhooks', webhookRoutes);

// ─── Global Middleware ──────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true, // Allow cookies
  })
);

// ─── API Routes ─────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api', customerRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/owner', ownerRoutes);

// ─── Health Check ───────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 Handler ────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ─── Global Error Handler ───────────────────────────────────────────
app.use(globalErrorHandler);

// ─── Start Server ───────────────────────────────────────────────────
app.listen(config.port, () => {
  console.log(`\n🏍️  Snap Rides API running on port ${config.port}`);
  console.log(`   Environment: ${config.nodeEnv}`);
  console.log(`   Frontend:    ${config.frontendUrl}`);
  console.log(`   SMS:         ${config.smsProvider}`);
  console.log(`   Email:       ${config.emailProvider}\n`);

  // Start the notification scheduler
  startScheduler();
});

export default app;
