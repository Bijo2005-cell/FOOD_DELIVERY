const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');

// Route: POST /api/food (Add food item)
router.post('/', foodController.addFood);

// Route: GET /api/food (Get all food items)
router.get('/', foodController.getAllFood);

// Route: GET /api/food/restaurant/:restaurantId (Get menu for a specific restaurant)
router.get('/restaurant/:restaurantId', foodController.getFoodByRestaurant);

module.exports = router;