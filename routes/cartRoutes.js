const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

const { authenticate } = require('../middleware/auth');

router.post('/add', authenticate, cartController.addToCart);
router.get('/', authenticate, cartController.getCart); // Removed :userId, using token instead
router.delete('/remove', authenticate, cartController.removeFromCart);
router.put('/update', authenticate, cartController.updateQuantity);

module.exports = router;