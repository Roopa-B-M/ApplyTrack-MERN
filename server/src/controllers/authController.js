const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const FIELDS = ['name', 'email', 'password'];

// Same mass-assignment guard as applicationController.pickFields.
const pickFields = (body = {}) => {
  const data = {};
  FIELDS.forEach((f) => { if (body[f] !== undefined) data[f] = body[f]; });
  return data;
};

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Response shape shared by register/login; the password hash is never exposed.
const authResponse = (res, status, user) =>
  res.status(status).json({
    success: true,
    data: {
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email },
    },
  });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = pickFields(req.body);
  if (email && await User.exists({ email: String(email).trim().toLowerCase() })) {
    throw new AppError('An account with this email already exists', 400);
  }
  const user = await User.create({ name, email, password }); // pre-save hook hashes
  return authResponse(res, 201, user);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = pickFields(req.body);
  if (!email || !password) throw new AppError('Email and password are required', 400);

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  // Unknown email and wrong password get the same 401 (no user enumeration).
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  return authResponse(res, 200, user);
});
