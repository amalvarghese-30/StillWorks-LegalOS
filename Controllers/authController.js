const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../Models/User');
const asyncHandler = require('express-async-handler');
const AuditLog = require('../Models/AuditLog');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // Check if user already exists
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role || 'employee'
  });

  if (user) {
    // Log user registration
    await AuditLog.logAction({
      action: 'CREATE_USER',
      entityType: 'User',
      entityId: user._id,
      userId: user._id,
      description: `User registered: ${user.name} (${user.email})`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Check for user
  const user = await User.findOne({ email }).select('+password');

  if (user && (await user.comparePassword(password))) {
    // Check if account is locked
    if (user.lockUntil && user.lockUntil > Date.now()) {
      res.status(423);
      throw new Error('Account is temporarily locked due to too many failed login attempts');
    }

    // Reset failed login attempts
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = Date.now();
    await user.save();

    // Log successful login
    await AuditLog.logAction({
      action: 'LOGIN',
      entityType: 'Session',
      userId: user._id,
      description: `User logged in: ${user.name} (${user.email})`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } else {
    // Increment login attempts
    if (user) {
      user.loginAttempts += 1;

      // Lock account after 5 failed attempts
      if (user.loginAttempts >= 5) {
        user.lockUntil = Date.now() + 30 * 60 * 1000; // 30 minutes
      }

      await user.save();
    }

    // Log failed login attempt
    await AuditLog.logAction({
      action: 'LOGIN_FAILED',
      entityType: 'Session',
      description: `Failed login attempt for email: ${email}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);

  // Log profile access
  await AuditLog.logAction({
    action: 'VIEW_PROFILE',
    entityType: 'User',
    entityId: user._id,
    userId: user._id,
    description: `User viewed own profile: ${user.name}`,
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent') || req.headers['user-agent']
  });

  res.status(200).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  });
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res) => {
  // Log logout
  await AuditLog.logAction({
    action: 'LOGOUT',
    entityType: 'Session',
    userId: req.user.userId,
    description: `User logged out: ${req.user.name}`,
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent') || req.headers['user-agent']
  });

  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    message: 'Logged out'
  });
});