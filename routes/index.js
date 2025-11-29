// routes/index.js
const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');               // -> /auth/*
const v1Routes = require('./v1/admin.route');      // -> direct attendance/dashboard routes

router.use('/auth', authRoutes);
router.use('/', v1Routes); // mounts attendance & dashboard at /api/*

module.exports = router;
