const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('./asyncHandler');

const getToken = (req) => {
  const header = req.headers.authorization;
  return header && header.startsWith('Bearer ') ? header.split(' ')[1] : null;
};

// 1) AUTHENTICATION - who are you? (must send a valid token)
const protect = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) throw new AppError('Please log in to continue', 401);

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new AppError('Your session has expired, please log in again', 401);
  }

  // we load the user from the DB on every request, so a deleted user
  // or a changed role takes effect immediately (not only when the token expires)
  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('This account no longer exists', 401);

  req.user = user;
  next();
});

// like protect, but guests are allowed through (used for public pages that
// show extra info when you are logged in)
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch (err) {
      // bad token -> treat as guest
    }
  }
  next();
});

// 2) AUTHORIZATION - are you allowed? e.g. authorize('admin', 'instructor')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to do this', 403));
  }
  next();
};

module.exports = { protect, optionalAuth, authorize };
