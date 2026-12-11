const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users   (admin only)
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select('name email role createdAt')   // no password, no __v
    .sort({ createdAt: -1 });
  res.json(users);
});