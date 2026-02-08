const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// Test endpoint
router.get('/test', (req, res) => {
  console.log('Auth test endpoint hit');
  res.status(200).json({
    success: true,
    message: 'Auth routes are working!',
    timestamp: new Date().toISOString()
  });
});

// Register a new user
router.post('/register', 
  // Add validation middleware here if needed
  register
);

// Login user
router.post('/login', 
  // Add validation middleware here if needed
  login
);

module.exports = router;
