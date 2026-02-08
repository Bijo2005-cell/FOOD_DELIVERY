const Order = require('../models/Order');
const Food = require('../models/Food');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');

// --- STATS ---
// --- STATS ---
exports.getDashboardStats = async (req, res) => {
    try {
        const username = (req.user && req.user.username) ? req.user.username : "Hotel Annapoorna";

        // 1. Find the Restaurant document linked to this user
        // The 'owner' field might be the User ID or Username
        let restaurantDoc = null;
        if (req.user) {
            restaurantDoc = await Restaurant.findOne({
                $or: [
                    { owner: req.user._id.toString() },
                    { owner: username }
                ]
            });
        }

        let matchQuery = {};
        let restaurantNameRegex = null;

        if (restaurantDoc) {
            console.log(`[Dashboard] Found Restaurant: ${restaurantDoc.name} (ID: ${restaurantDoc._id})`);

            // PRIMARY STRATEGY: Match by restaurantId OR Name Regex (for backward compatibility)
            const escapedName = restaurantDoc.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            // Changed from ^...$ to ^... which allows "Hotel Annapoorna" to match "Hotel Annapoorna (Veg)"
            restaurantNameRegex = new RegExp(`^${escapedName}`, 'i');

            matchQuery = {
                $or: [
                    { restaurantId: restaurantDoc._id },
                    { restaurant: { $regex: restaurantNameRegex } }
                ]
            };
        } else {
            console.warn(`[Dashboard] No Restaurant found for user ${username}. Fallback to username matching.`);
            const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            restaurantNameRegex = new RegExp(`^${escapedUsername}$`, 'i');
            matchQuery = { restaurant: { $regex: restaurantNameRegex } };
        }

        console.log("[Dashboard] Match Query:", JSON.stringify(matchQuery));

        // 1. Total Orders & Revenue
        const totalStats = await Order.aggregate([
            { $match: { ...matchQuery, status: 'completed' } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" },
                    totalOrders: { $sum: 1 }
                }
            }
        ]);

        const allOrdersCount = await Order.countDocuments(matchQuery);

        // 2. Today's Revenue
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const todayStats = await Order.aggregate([
            {
                $match: {
                    ...matchQuery,
                    createdAt: { $gte: startOfDay },
                    status: { $in: ['completed', 'delivered'] }
                }
            },
            { $group: { _id: null, revenue: { $sum: "$totalAmount" } } }
        ]);

        // 3. Live/Active Orders
        const liveOrders = await Order.countDocuments({
            ...matchQuery,
            status: { $in: ['placed', 'preparing', 'ready', 'out_for_delivery'] }
        });
        console.log("[Dashboard] Live Orders Count:", liveOrders);

        // 4. Weekly Revenue (Last 7 Days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const weeklyRevenue = await Order.aggregate([
            {
                $match: {
                    ...matchQuery,
                    createdAt: { $gte: sevenDaysAgo },
                    status: 'completed'
                }
            },
            {
                $group: {
                    _id: { $dayOfWeek: "$createdAt" },
                    total: { $sum: "$totalAmount" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // Format weekly revenue for chart
        const weeklyChartData = Array(7).fill(0);
        weeklyRevenue.forEach(day => {
            let index = day._id - 2;
            if (index === -1) index = 6;
            weeklyChartData[index] = day.total;
        });

        const totalWeeklyRevenue = weeklyChartData.reduce((a, b) => a + b, 0);

        // 5. Top Selling Items
        const topItems = await Order.aggregate([
            { $match: matchQuery },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.name",
                    count: { $sum: "$items.quantity" },
                    image: { $first: "$items.image" }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        const avgTime = "28 mins";

        res.status(200).json({
            success: true,
            stats: {
                revenue: todayStats.length ? todayStats[0].revenue : 0,
                totalRevenue: totalStats.length ? totalStats[0].totalRevenue : 0,
                totalOrders: allOrdersCount,
                liveOrders,
                rating: 4.8,
                avgTime,
                weeklyRevenue: weeklyChartData,
                totalWeeklyRevenue,
                topItems: topItems.map(i => ({ name: i._id, orders: i.count, image: i.image }))
            }
        });

    } catch (error) {
        console.error("Stats Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// --- MENU MANAGEMENT ---
// --- MENU MANAGEMENT ---
exports.getRestaurantMenu = async (req, res) => {
    try {
        const username = (req.user && req.user.username) ? req.user.username : "Hotel Annapoorna";

        let restaurantDoc = null;
        if (req.user) {
            restaurantDoc = await Restaurant.findOne({
                $or: [
                    { owner: req.user._id.toString() },
                    { owner: username }
                ]
            });
        }

        let restaurantNameRegex;
        if (restaurantDoc) {
            const escapedName = restaurantDoc.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            restaurantNameRegex = new RegExp(`^${escapedName}`, 'i');
        } else {
            const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            restaurantNameRegex = new RegExp(`^${escapedUsername}`, 'i');
        }

        // Filter food by this restaurant using regex
        const menu = await Food.find({ restaurant: { $regex: restaurantNameRegex } });
        res.status(200).json(menu);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addMenuItem = async (req, res) => {
    try {
        const newItem = new Food({
            ...req.body,
            // Force these for consistency if not provided
            restaurant: req.user.username || "Hotel Annapoorna",
            rating: 0,
            isAvailable: true
        });
        await newItem.save();
        res.status(201).json({ success: true, item: newItem });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteMenuItem = async (req, res) => {
    try {
        await Food.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Item deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.toggleStock = async (req, res) => {
    try {
        const item = await Food.findById(req.params.id);
        if (item) {
            item.isAvailable = !item.isAvailable;
            await item.save();
            res.status(200).json({ success: true, isAvailable: item.isAvailable });
        } else {
            res.status(404).json({ message: "Item not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- ORDERS ---
// --- ORDERS ---
exports.getRestaurantOrders = async (req, res) => {
    try {
        const username = (req.user && req.user.username) ? req.user.username : "Hotel Annapoorna";

        let restaurantDoc = null;
        if (req.user) {
            restaurantDoc = await Restaurant.findOne({
                $or: [
                    { owner: req.user._id.toString() },
                    { owner: username }
                ]
            });
        }

        let query = {};
        if (restaurantDoc) {
            console.log(`[Generic Orders] Fetching for Restaurant ID: ${restaurantDoc._id} (${restaurantDoc.name})`);
            const escapedName = restaurantDoc.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            // Use prefix match to catch variations like "Hotel Annapoorna (Veg)"
            const restaurantNameRegex = new RegExp(`^${escapedName}`, 'i');

            query = {
                $or: [
                    { restaurantId: restaurantDoc._id },
                    { restaurant: { $regex: restaurantNameRegex } }
                ]
            };
        } else {
            console.log(`[Generic Orders] No specific restaurant doc found for user ${username}. Fallback to name regex.`);
            const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const restaurantNameRegex = new RegExp(`^${escapedUsername}$`, 'i');
            query = { restaurant: { $regex: restaurantNameRegex } };
        }

        const orders = await Order.find(query).sort({ createdAt: -1 });
        console.log(`[Generic Orders] Found ${orders.length} orders.`);
        res.status(200).json(orders);
    } catch (error) {
        console.error("Get Orders Error:", error);
        res.status(500).json({ message: error.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        res.status(200).json({ success: true, order });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
