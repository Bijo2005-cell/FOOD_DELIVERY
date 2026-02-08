const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');

// Route: POST /api/coupons (Create a new coupon)
router.post('/', couponController.createCoupon);

// Route: POST /api/coupons/verify (Check if a code is valid)
router.post('/verify', couponController.verifyCoupon);

// Route: GET /api/coupons (Get all coupons - useful for admin)
router.get('/', couponController.getAllCoupons);

module.exports = router;