const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');

// @desc  Register a new user (customer, chef, or admin-created)
// @route POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  if (!name || !email || !password || !phone) {
    return res.status(400).json({ success: false, message: 'name, email, password and phone are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists' });
  }

  // Only allow 'customer' or 'chef' at self-registration; admins are provisioned separately.
  const safeRole = ['customer', 'chef'].includes(role) ? role : 'customer';

  const user = await User.create({ name, email, password, phone, role: safeRole });

  res.status(201).json({
    success: true,
    token: generateToken(user._id),
    user: user.toSafeObject()
  });
});

// @desc  Login
// @route POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'email and password are required' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.isActive || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    success: true,
    token: generateToken(user._id),
    user: user.toSafeObject()
  });
});

// @desc  Get current logged-in user
// @route GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});
