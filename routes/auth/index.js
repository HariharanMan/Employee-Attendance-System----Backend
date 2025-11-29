// routes/auth/index.js
const express = require('express');
const router = express.Router();

const adminAuthRoutes = require('./admin.route');

// Final path:
// /api/auth/register
// /api/auth/login
// /api/auth/me
router.use('/', adminAuthRoutes);

module.exports = router;
