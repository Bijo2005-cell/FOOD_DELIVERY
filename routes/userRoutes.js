const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

const { authenticate } = require('../middleware/auth');

// --- NEW ROUTE TO FIX REDIRECT LOOP ---
// This handles the request when frontend checks "Who am I?"
router.get('/me', authenticate, (req, res) => {
    res.status(200).json({
        success: true,
        message: "User validated",
        user: req.user
    });
});

// Standard Routes
router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

// IMPORTANT: Put /:id LAST because "me" would be treated as an ID otherwise
router.get('/:id', authenticate, userController.getUserProfile);

module.exports = router;