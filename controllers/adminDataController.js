const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');

// 1. Get Dashboard Counts (Overview)
exports.getDashboardStats = async (req, res) => {
  try {
    const revenueAgg = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);
    const revenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    const activeOrders = await Order.countDocuments({ status: { $in: ['placed', 'preparing', 'out_for_delivery'] } });
    const restaurantCount = await Restaurant.countDocuments();
    const agentCount = await User.countDocuments({ role: 'delivery' });

    res.json({
      success: true,
      stats: {
        revenue,
        activeOrders,
        restaurantCount,
        agentCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Get Users by Role (For Agents and Customers lists)
exports.getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params; 
    const users = await User.find({ role }).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Create Delivery Agent
exports.createAgent = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    user = new User({
      username: name,
      email,
      phone,
      password: password || '123456',
      role: 'delivery',
    });

    await user.save();
    res.status(201).json({ success: true, message: 'Agent added successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Get All Restaurants (FIXED: Removed Populate)
exports.getRestaurants = async (req, res) => {
  try {
    // We do NOT use .populate('owner') because your DB has 'owner' as a string name.
    const restaurants = await Restaurant.find({}).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: restaurants,
      count: restaurants.length,
    });
  } catch (error) {
    console.error("Error fetching restaurants:", error);
    res.status(500).json({
      success: false,
      message: "Server Error: Could not fetch restaurants",
      error: error.message
    });
  }
};

// 5. Create Restaurant (NEW FUNCTION)
exports.createRestaurant = async (req, res) => {
  try {
    const { name, location } = req.body;

    const newRestaurant = new Restaurant({
      name: name,
      location: location,
      status: "Active",
      owner: "Admin Added", // Placeholder owner name
      revenue: "₹0",
      orders: 0,
      rating: 0,
      joined: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    });

    await newRestaurant.save();

    res.status(201).json({
      success: true,
      data: newRestaurant,
      message: 'Restaurant created successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};