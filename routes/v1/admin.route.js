// routes/v1/admin.route.js
const express = require('express');
const router = express.Router();

const ctrl = require('../../controllers/v1/admin.controller');
const { protect, authorize } = require('../../middleware/authMiddleware');

// Debug – See all exported controller functions
console.log("CTRL EXPORTS:", Object.keys(ctrl));

// ===============================
// Manager: Create Employee
// ===============================
router.post(
  '/attendance/employee',
  protect,
  authorize('manager'),
  ctrl.createEmployee
);

// ===============================
// Employee Endpoints
// ===============================
router.post(
  '/attendance/checkin',
  protect,
  authorize('employee', 'manager'),
  ctrl.checkIn
);

router.post(
  '/attendance/checkout',
  protect,
  authorize('employee', 'manager'),
  ctrl.checkOut
);

router.get(
  '/attendance/my-history',
  protect,
  authorize('employee', 'manager'),
  ctrl.myHistory
);

router.get(
  '/attendance/my-summary',
  protect,
  authorize('employee', 'manager'),
  ctrl.mySummary
);

router.get(
  '/attendance/today',
  protect,
  authorize('employee', 'manager'),
  ctrl.todayStatus
);

// ===============================
// Manager Attendance Endpoints
// ===============================
router.get(
  '/attendance/all',
  protect,
  authorize('manager'),
  ctrl.allAttendance
);

router.get(
  '/attendance/employee/:id',
  protect,
  authorize('manager'),
  ctrl.attendanceByEmployee
);

router.get(
  '/attendance/summary',
  protect,
  authorize('manager'),
  ctrl.teamSummary
);

router.get(
  '/attendance/export',
  protect,
  authorize('manager'),
  ctrl.exportCSV
);

router.get(
  '/attendance/today-status',
  protect,
  authorize('manager'),
  ctrl.todayStatusAll
);

// ===============================
// Dashboard
// ===============================
router.get(
  '/dashboard/employee',
  protect,
  authorize('employee', 'manager'),
  ctrl.dashboardEmployee
);

router.get(
  '/dashboard/manager',
  protect,
  authorize('manager'),
  ctrl.dashboardManager
);

module.exports = router;
