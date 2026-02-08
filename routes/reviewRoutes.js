const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');

// Route: POST /api/reviews (Add a review)
router.post('/', reviewController.addReview);

// Route: GET /api/reviews/restaurant/:restaurantId (Get reviews for a restaurant)
router.get('/restaurant/:restaurantId', reviewController.getRestaurantReviews);

module.exports = router;