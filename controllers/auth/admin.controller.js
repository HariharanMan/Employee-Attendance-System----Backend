// controllers/auth/admin.controller.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');

const ALLOWED_ROLES = ['manager', 'employee'];
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

// Register (no regex checks here — validate upstream or via middleware if needed)
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, employeeId, department } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

    const chosenRole = role ? String(role).toLowerCase() : 'employee';
    if (!ALLOWED_ROLES.includes(chosenRole)) return res.status(400).json({ message: 'Invalid role' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    if (employeeId) {
      const existingEmp = await User.findOne({ employeeId });
      if (existingEmp) return res.status(409).json({ message: 'employeeId already in use' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: chosenRole,
      employeeId: employeeId || undefined,
      department: department || undefined
    });

    const payload = { id: user._id.toString(), role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.status(201).json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId || null,
        department: user.department || null
      },
      token
    });
  } catch (err) {
    next(err);
  }
};

// Login (no regex checks here)
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing credentials' });

    const user = await User.findOne({ email }).select('+password employeeId department role name email');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    if (!ALLOWED_ROLES.includes(user.role)) {
      return res.status(403).json({ message: 'Role not allowed to use this system' });
    }

    const payload = { id: user._id.toString(), role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId || null,
        department: user.department || null
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.me = async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    // req.user should already contain id, role, name, email (set by protect)
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
};
