// server.js
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const connectDB = require('./database/connection');

const authRoutes = require('./routes/auth');
const v1Routes = require('./routes/v1');

let multerError;
try {
  multerError = require('./middleware/error.multer');
} catch (e) {
  multerError = null;
}

let errorHandler;
try {
  errorHandler = require('./middleware/errorHandler');
} catch (e) {
  // fallback simple error handler
  errorHandler = (err, req, res, next) => {
    console.error(err);
    res.status(err?.status || 500).json({ message: err?.message || 'Server error' });
  };
}

const app = express();

// connect DB (don't block startup; errors inside connectDB will exit process)
connectDB();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount routers
// Auth => /api/auth/...
app.use('/api/auth', authRoutes);

// API v1 routes (attendance + dashboard) => mounted at /api/*
app.use('/api', v1Routes);

// Root health-check
app.get('/', (req, res) => res.send('API is running'));

// 404 handler for any /api/* route (must come after router mounts)
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Multer-specific error handler (if present). It's an error middleware (err, req, res, next).
if (typeof multerError === 'function') {
  app.use(multerError);
}

// Central error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
