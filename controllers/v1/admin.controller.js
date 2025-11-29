// controllers/v1/admin.controller.js
const Attendance = require('../../models/Attendance');
const User = require('../../models/User');
const mongoose = require('mongoose');
const dayjs = require('dayjs');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/* Helper: YYYY-MM-DD */
const todayStr = (d = new Date()) => dayjs(d).format('YYYY-MM-DD');

/* -----------------------
   Employee flows
   ----------------------- */

// POST /api/attendance/checkin
exports.checkIn = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const date = todayStr();
    const now = new Date();

    let att;
    try {
      att = await Attendance.create({ userId, date, checkInTime: now, status: 'present' });
    } catch (err) {
      if (err.code === 11000) {
        att = await Attendance.findOne({ userId, date });
        if (!att) return res.status(500).json({ message: 'Unexpected error' });
        if (att.checkInTime) return res.status(400).json({ message: 'Already checked in' });
        att.checkInTime = now;
        const h = now.getHours(), m = now.getMinutes();
        if (h > 9 || (h === 9 && m > 30)) att.status = 'late';
        await att.save();
      } else {
        throw err;
      }
    }

    res.status(201).json({ message: 'Checked in', attendance: att });
  } catch (err) {
    next(err);
  }
};

// POST /api/attendance/checkout
exports.checkOut = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const date = todayStr();
    const now = new Date();

    const att = await Attendance.findOne({ userId, date });
    if (!att) return res.status(400).json({ message: 'No check-in found for today' });
    if (att.checkOutTime) return res.status(400).json({ message: 'Already checked out' });
    if (!att.checkInTime) return res.status(400).json({ message: 'Must check-in first' });

    att.checkOutTime = now;
    const diffMs = att.checkOutTime - att.checkInTime;
    const hours = diffMs / (1000 * 60 * 60);
    att.totalHours = Math.round(hours * 100) / 100;
    if (att.totalHours < 4) att.status = 'half-day';
    await att.save();

    res.json({ message: 'Checked out', attendance: att });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/my-history
exports.myHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { from, to, page = 1, limit = 100 } = req.query;

    const userObjectId = new mongoose.Types.ObjectId(userId);

    const q = { userId: userObjectId };

    if (from || to) {
      q.date = {};
      if (from) q.date.$gte = from;
      if (to) q.date.$lte = to;
    }

    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    const records = await Attendance.find(q)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Attendance.countDocuments(q);

    res.json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      records
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/my-summary
exports.mySummary = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { year, month } = req.query;

    const now = dayjs();
    const y = year || now.year();
    const m = month ? String(month).padStart(2, '0') : String(now.month() + 1).padStart(2, '0');

    const start = dayjs(`${y}-${m}-01`).format('YYYY-MM-DD');
    const end = dayjs(start).endOf('month').format('YYYY-MM-DD');

    const userObjectId = new mongoose.Types.ObjectId(userId);

    const agg = await Attendance.aggregate([
      {
        $match: {
          userId: userObjectId,
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          hours: { $sum: '$totalHours' }
        }
      }
    ]);

    const summary = { present: 0, absent: 0, late: 0, 'half-day': 0, totalHours: 0 };

    agg.forEach(a => {
      summary[a._id] = a.count || 0;
      summary.totalHours += a.hours || 0;
    });

    res.json({ year: y, month: m, summary });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/today
exports.todayStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const date = todayStr();
    const att = await Attendance.findOne({ userId, date });
    if (!att) return res.json({ status: 'not_checked_in', date });
    res.json({ status: att.status, attendance: att });
  } catch (err) {
    next(err);
  }
};

/* -----------------------
   Manager flows
   ----------------------- */

/* 
   Manager — CREATE EMPLOYEE
   POST /api/attendance/employee
*/
exports.createEmployee = async (req, res, next) => {
  try {
    const { name, email, department, password } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'name and email are required' });
    }

    // Check email exists
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    // Generate Employee ID
    const employeeId = "EMP-" + crypto.randomBytes(4).toString("hex").toUpperCase();

    const tempPassword =
      password && password.length >= 6
        ? password
        : crypto.randomBytes(8).toString("hex");

    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "employee",
      employeeId,
      department: department || null,
    });

    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        employeeId: user.employeeId,
        department: user.department,
        role: user.role
      },
      credentials: {
        email: user.email,
        password: tempPassword
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/all
exports.allAttendance = async (req, res, next) => {
  try {
    const { date = todayStr(), page = 1, limit = 200 } = req.query;
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    const records = await Attendance.find({ date })
      .populate('userId', 'name email role employeeId department')
      .sort({ 'userId.name': 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Attendance.countDocuments({ date });
    res.json({ date, total, records });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/employee/:id
exports.attendanceByEmployee = async (req, res, next) => {
  try {
    const employeeId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(employeeId)) return res.status(400).json({ message: 'Invalid id' });

    const { from, to, page = 1, limit = 200 } = req.query;
    const q = { userId: new mongoose.Types.ObjectId(employeeId) };
    if (from || to) {
      q.date = {};
      if (from) q.date.$gte = from;
      if (to) q.date.$lte = to;
    }
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const records = await Attendance.find(q).sort({ date: -1 }).skip(skip).limit(parseInt(limit));
    const total = await Attendance.countDocuments(q);
    res.json({ total, page: parseInt(page), limit: parseInt(limit), records });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/summary
exports.teamSummary = async (req, res, next) => {
  try {
    let { year, month } = req.query;
    const now = dayjs();
    year = year || now.year();
    month = month ? String(month).padStart(2, '0') : String(now.month() + 1).padStart(2, '0');
    const start = dayjs(`${year}-${month}-01`).format('YYYY-MM-DD');
    const end = dayjs(start).endOf('month').format('YYYY-MM-DD');

    const agg = await Attendance.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      { $group: { _id: '$status', count: { $sum: 1 }, hours: { $sum: '$totalHours' } } }
    ]);

    const summary = { present: 0, absent: 0, late: 0, 'half-day': 0, totalHours: 0 };
    agg.forEach(a => {
      summary[a._id] = a.count || 0;
      summary.totalHours += (a.hours || 0);
    });

    res.json({ year, month, summary });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/export
exports.exportCSV = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    let q = {};
    if (from || to) {
      q.date = {};
      if (from) q.date.$gte = from;
      if (to) q.date.$lte = to;
    }

    const records = await Attendance.find(q).populate('userId', 'name email employeeId department');
    const header = ['userId', 'employeeId', 'name', 'email', 'department', 'date', 'checkInTime', 'checkOutTime', 'status', 'totalHours'];
    const lines = [header.join(',')];
    records.forEach(r => {
      const row = [
        r.userId ? r.userId._id.toString() : '',
        r.userId ? (r.userId.employeeId || '') : '',
        r.userId ? `"${(r.userId.name || '').replace(/"/g,'""')}"` : '',
        r.userId ? (r.userId.email || '') : '',
        r.userId ? (r.userId.department || '') : '',
        r.date,
        r.checkInTime ? new Date(r.checkInTime).toISOString() : '',
        r.checkOutTime ? new Date(r.checkOutTime).toISOString() : '',
        r.status || '',
        r.totalHours || 0
      ];
      lines.push(row.join(','));
    });

    const csv = lines.join('\n');
    res.setHeader('Content-disposition', 'attachment; filename=attendance.csv');
    res.set('Content-Type', 'text/csv');
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/today-status
exports.todayStatusAll = async (req, res, next) => {
  try {
    const date = todayStr();
    const present = await Attendance.find({ date }).populate('userId', 'name email employeeId department role');
    res.json({ date, present });
  } catch (err) {
    next(err);
  }
};

/* -----------------------
   Dashboard endpoints
   ----------------------- */

// GET /api/dashboard/employee
exports.dashboardEmployee = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const date = todayStr();
    const today = await Attendance.findOne({ userId: new mongoose.Types.ObjectId(userId), date });
    const month = dayjs().format('MM');
    const year = dayjs().format('YYYY');

    const start = dayjs(`${year}-${month}-01`).format('YYYY-MM-DD');
    const end = dayjs(start).endOf('month').format('YYYY-MM-DD');

    const agg = await Attendance.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId), date: { $gte: start, $lte: end } } },
      { $group: { _id: null, presentDays: { $sum: 1 }, totalHours: { $sum: '$totalHours' } } }
    ]);

    const stats = agg[0] || { presentDays: 0, totalHours: 0 };

    res.json({ todayStatus: today ? today.status : 'not_checked_in', monthStats: stats });
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/manager
exports.dashboardManager = async (req, res, next) => {
  try {
    const date = todayStr();
    const presentCount = await Attendance.countDocuments({ date });
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const percentPresent = totalEmployees === 0 ? 0 : Math.round((presentCount / totalEmployees) * 10000) / 100;

    res.json({ date, presentCount, totalEmployees, percentPresent });
  } catch (err) {
    next(err);
  }
};
