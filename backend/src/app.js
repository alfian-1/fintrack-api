require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/error');

// Import routes
const authRoutes = require('./modules/auth/auth.routes');
const walletRoutes = require('./modules/wallet/wallet.routes');
const categoryRoutes = require('./modules/category/category.routes');
const transactionRoutes = require('./modules/transaction/transaction.routes');
const reportRoutes = require('./modules/report/report.routes');
const telegramWebhookRoutes = require('./telegram/webhook.routes');

// Initialize Telegram Bot
require('./telegram/bot');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

app.use('/api/auth', authRoutes);
app.use('/api/wallets', walletRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/webhook/telegram', telegramWebhookRoutes);

// 404 handler
app.use((req, res, next) => {
  const err = new Error(`Route ${req.method} ${req.url} not found`);
  err.statusCode = 404;
  next(err);
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});

module.exports = app;
