const Restaurant = require('../models/Restaurant');

// @desc    Get all restaurants (for admin)
// @route   GET /api/v1/admin/restaurants
// @access  Private (Admin only)
exports.getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({})
      .populate('owner', 'username email')
      .sort('createdAt');

    res.status(200).json({
      success: true,
      data: restaurants,
      count: restaurants.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Approve a new restaurant
// @route   PUT /api/v1/admin/restaurants/:id/approve
// @access  Private (Admin only)
exports.approveRestaurant = async (req, res) => {
  try {
    // Validate ObjectId format
    if (!require('mongoose').Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid restaurant ID format',
      });
    }

    const { status } = req.body;

    const validStatuses = ['Approved', 'Rejected'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Please provide a valid status. Valid statuses: ${validStatuses.join(', ')}`,
      });
    }

    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }

    restaurant.status = status;
    await restaurant.save();

    res.status(200).json({
      success: true,
      data: restaurant,
      message: `Restaurant ${status.toLowerCase()} successfully`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

