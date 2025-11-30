// routes/auth/admin.route.js
const express = require('express');
const router = express.Router();
const authCtrl = require('../../controllers/auth/admin.controller');
const { protect } = require('../../middleware/authMiddleware');

// Auth endpoints
// POST  /api/auth/register
// POST  /api/auth/login
// GET   /api/auth/me
router.post('/register', authCtrl.register);
router.post('/login', authCtrl.login);
router.get('/me', protect, authCtrl.me);
router.patch('/me', protect, authCtrl.updateMe);

module.exports = router;
