const express = require('express');
const router = express.Router();
const { 
  getDashboardStats, 
  getUsersByRole, 
  createAgent,
  getRestaurants,
  createRestaurant // Ensure this is imported
} = require('../controllers/adminDataController');

// Dashboard Stats
router.get('/stats', getDashboardStats);

// Restaurants
router.get('/restaurants', getRestaurants);
router.post('/restaurant', createRestaurant); // POST route for adding restaurants

// Users (Agents & Customers)
router.get('/users/:role', getUsersByRole);
router.post('/agent', createAgent);

module.exports = router;