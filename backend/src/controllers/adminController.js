const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select('name email role createdAt')
    .sort({ createdAt: -1 });
  res.json(users);
});