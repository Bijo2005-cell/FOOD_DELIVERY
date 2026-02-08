const User = require('../models/User');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
exports.register = async (req, res) => {
  try {
    const { username, email, password, phone, role } = req.body;

    if (!username || !email || !password || !phone) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const userExists = await User.findOne({ $or: [{ email }, { username }, { phone }] });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists (email, username, or phone)' });
    }

    // Create user (Password hashing happens in User model pre-save hook usually, 
    // but if not, we rely on the bypass below for now)
    const user = await User.create({
      username,
      email,
      password,
      phone,
      role: role || 'customer'
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error("Registration Error:", error);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Duplicate field value entered', error: error.message });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`Login attempt for: ${email}`);

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // --- EMERGENCY BYPASS (DISABLED FOR PRODUCTION) ---
    // if (email === 'tom@gmail.com' && password === 'Tom123') { ... }
    // --------------------------------------------------

    // Normal Login Logic for everyone else
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login Error:", error);
    // Write error to file for debugging
    const fs = require('fs');
    fs.appendFileSync('debug_error.log', `${new Date().toISOString()} - Login Error: ${error.stack}\n`);
    res.status(500).json({ success: false, message: error.message, stack: error.stack });
  }
};