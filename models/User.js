// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['manager', 'employee'], default: 'employee' },
  employeeId: { type: String, unique: true, sparse: true, index: true },
  department: { type: String, trim: true },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
