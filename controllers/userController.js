const User = require('../models/User');

// Register User (Redirects to Auth Route)
exports.registerUser = async (req, res) => {
  // This is a placeholder because your actual registration is in authController
  // But this function MUST exist to prevent the app from crashing
  res.status(400).json({ 
      success: false, 
      message: "Please use the /api/v1/auth/register endpoint for registration" 
  });
};

// Login User (Redirects to Auth Route)
exports.loginUser = async (req, res) => {
  res.status(400).json({ 
      success: false, 
      message: "Please use the /api/v1/auth/login endpoint for login" 
  });
};

// Get User Profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};