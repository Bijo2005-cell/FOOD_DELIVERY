const express = require('express');
const router = express.Router();
const { authenticate: protect, authorize } = require('../middleware/auth');
const {
    getAvailableOrders,
    acceptOrder,
    updateDeliveryStatus,
    getActiveOrder,
    getHistory
} = require('../controllers/deliveryController');

// All routes are protected and for delivery role only (or admin)
router.use(protect);
router.use(authorize('delivery', 'admin'));

router.get('/available', getAvailableOrders);
router.get('/active', getActiveOrder);
router.post('/accept/:id', acceptOrder);
router.put('/status/:id', updateDeliveryStatus);
router.get('/history', getHistory);

module.exports = router;
