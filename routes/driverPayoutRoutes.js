const express = require('express');
const router = express.Router();
const driverPayoutController = require('../controllers/driverPayoutController');

// Route: POST /api/payouts (Record a payment)
router.post('/', driverPayoutController.createPayout);

// Route: GET /api/payouts/:driverId (Get history for a specific driver)
router.get('/:driverId', driverPayoutController.getDriverHistory);

module.exports = router;