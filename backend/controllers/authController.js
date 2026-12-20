const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { EMAIL_RE, str, passwordProblem } = require('../utils/validate');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/register
exports.register = asyncHandler(async (req, res) => {
  const name = str(req.body.name);
  const email = str(req.body.email).toLowerCase();
  const password = req.body.password;
  const { role } = req.body;

  if (!name || !email || !password) throw new AppError('Please fill in all fields', 400);
  if (!EMAIL_RE.test(email)) throw new AppError('Please enter a valid email address', 400);

  const problem = passwordProblem(password);
  if (problem) throw new AppError(problem, 400);

  // nobody can make themselves an admin through the public form
  if (role === 'admin') {
    throw new AppError('Admin accounts cannot be created through registration', 403);
  }

  if (await User.findOne({ email })) throw new AppError('Email already registered', 400);

  // password is hashed by the pre-save hook in the User model (bcrypt)
  const user = await User.create({
    name,
    email,
    password,
    role: role === 'instructor' ? 'instructor' : 'student',
  });

  res.status(201).json({ ...publicUser(user), token: generateToken(user._id) });
});

// POST /api/login
exports.login = asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = req.body.password;

  if (!email || typeof password !== 'string' || !password) {
    throw new AppError('Email and password are required', 400);
  }

  // password is select:false, so we have to ask for it explicitly here
  const user = await User.findOne({ email }).select('+password');

  // same message for "no such user" and "wrong password" so attackers can't tell which
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  res.json({ ...publicUser(user), token: generateToken(user._id) });
});

// GET /api/me  (token required) - the frontend uses this to re-check the session
exports.me = asyncHandler(async (req, res) => {
  res.json(publicUser(req.user));
});
