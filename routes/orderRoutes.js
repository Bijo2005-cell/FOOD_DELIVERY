const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

const { authenticate } = require('../middleware/auth');

// 1. Place a new order
router.post('/', authenticate, orderController.createOrder);

// 2. Get order history for logged in user (matches frontend /my-orders)
router.get('/my-orders', authenticate, orderController.getUserOrders);

// 3. Get single order details
router.get('/:id', authenticate, orderController.getOrderById);

// 4. Update status (Admin/Restaurant only ideally, but adding auth first)
router.put('/:id', authenticate, orderController.updateOrderStatus);

module.exports = router;