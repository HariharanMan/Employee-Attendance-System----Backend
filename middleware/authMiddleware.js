// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

async function protect(req, res, next) {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = { id: user._id.toString(), role: user.role, name: user.name, email: user.email, employeeId: user.employeeId, department: user.department };
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized', error: err.message });
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    try {
      if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
      if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
      return next();
    } catch (err) {
      return res.status(500).json({ message: 'Authorization error', error: err.message });
    }
  };
}

module.exports = { protect, authorize };
