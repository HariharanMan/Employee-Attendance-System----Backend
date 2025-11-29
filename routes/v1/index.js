// routes/v1/index.js
const express = require('express');
const router = express.Router();

// This file should *export a router* that mounts admin routes at root.
// admin.route already defines /attendance/* and /dashboard/* paths.
const adminV1Routes = require('./admin.route');

router.use('/', adminV1Routes);

module.exports = router;
