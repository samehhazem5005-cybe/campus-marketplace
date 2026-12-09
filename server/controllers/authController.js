const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function userPayload(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // role is never taken from the request, so nobody can register as admin
    const user = await User.create({ name, email, password });
    res.status(201).json({ user: userPayload(user), token: signToken(user._id) });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Wrong email or password' });
    }
    res.json({ user: userPayload(user), token: signToken(user._id) });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.me = (req, res) => {
  res.json({ user: userPayload(req.user) });
};

// GET /api/users  (admin)
exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json(users.map(userPayload));
  } catch (err) {
    next(err);
  }
};
