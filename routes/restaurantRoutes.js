const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const dashboardController = require('../controllers/restaurantDashboardController');
const { authenticate } = require('../middleware/auth');

// --- DASHBOARD ROUTES (Protected) ---
router.get('/dashboard/stats', authenticate, dashboardController.getDashboardStats);

// Menu
router.get('/dashboard/menu', authenticate, dashboardController.getRestaurantMenu);
router.post('/dashboard/menu', authenticate, dashboardController.addMenuItem);
router.delete('/dashboard/menu/:id', authenticate, dashboardController.deleteMenuItem);
router.put('/dashboard/menu/:id/stock', authenticate, dashboardController.toggleStock);

// Orders
router.get('/dashboard/orders', authenticate, dashboardController.getRestaurantOrders);
router.put('/dashboard/orders/:id/status', authenticate, dashboardController.updateOrderStatus);

// Route: POST /api/restaurants (Add a new restaurant)
router.post('/', restaurantController.createRestaurant);

// Route: GET /api/restaurants (Get all restaurants)
router.get('/', restaurantController.getAllRestaurants);

// Route: GET /api/restaurants/:id (Get single restaurant details)
router.get('/:id', restaurantController.getRestaurantById);

module.exports = router;