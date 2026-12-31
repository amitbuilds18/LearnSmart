const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateRegisterInput, validateLoginInput } = require('../validators/validators');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

// @desc    Register a new student account
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { errors, data } = validateRegisterInput(req.body);
  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }

  const existingUser = await User.findOne({ email: data.email });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  // SECURITY: Always force role to 'student' regardless of request body
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: 'student',
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    token,
    user: formatUser(user),
  });
});

// @desc    Login student or admin
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { errors, data } = validateLoginInput(req.body);
  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }

  // Explicitly select password since it is excluded by default
  const user = await User.findOne({ email: data.email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await user.comparePassword(data.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    token,
    user: formatUser(user),
  });
});

// @desc    Get currently logged-in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
});

module.exports = { register, login, getMe };
