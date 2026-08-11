const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc  Admin: list users (optionally filter by role)
// @route GET /api/users
// @access Private (admin)
exports.listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;

  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});

// @desc  Admin: deactivate/reactivate a user
// @route PATCH /api/users/:id/status
// @access Private (admin)
exports.setUserActive = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: !!isActive }, { new: true }).select('-password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, data: user });
});
