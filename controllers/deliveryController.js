const Order = require('../models/Order');
const User = require('../models/User');

// 1. Get Available Orders (Status: 'ready', No Agent Assigned)
exports.getAvailableOrders = async (req, res) => {
    console.log("DELIVERY: Received request for available orders");
    console.log("User:", req.user._id, req.user.role);
    try {
        // DEMO MODE: Fetch ANY 5 orders to satisfy "display any order" request
        // We exclude nothing, just get the latest ones.
        const orders = await Order.find({})
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('restaurantId', 'name address');

        // Transform for UI
        const formattedOrders = orders.map(o => ({
            id: o._id,
            restaurant: o.restaurant, // or o.restaurantId.name if populated
            customer: "Customer", // We might want to hide name until accepted or fetch user name
            address: o.restaurantId ? o.restaurantId.address : "Restaurant Location",
            pickup: o.restaurantId ? o.restaurantId.address : "Restaurant",
            drop: `${o.address.street}, ${o.address.city}`, // Customer Address
            distance: 2.5, // Mock distance or calculate if coords exist
            earning: 40 + o.items.length * 5, // simple mock calculation
            surgeBonus: 0,
            items: o.items.map(i => ({ name: i.name, qty: i.quantity })),
            totalAmount: o.totalAmount
        }));

        res.status(200).json(formattedOrders);
    } catch (error) {
        console.error("Get Available Orders Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// 2. Accept Order
exports.acceptOrder = async (req, res) => {
    try {
        const orderId = req.params.id;
        const agentId = req.user._id;

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.deliveryAgent) return res.status(400).json({ message: "Order already taken" });

        order.deliveryAgent = agentId;
        // Status typically stays 'ready' until picked up, or we can use a custom status 'accepted'
        // For this flow, let's keep it 'ready' but assigned.
        await order.save();

        res.status(200).json({ success: true, message: "Order accepted", order });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Update Delivery Status (Pickup / Deliver)
exports.updateDeliveryStatus = async (req, res) => {
    try {
        const { status } = req.body; // 'out_for_delivery' or 'delivered'
        const orderId = req.params.id;

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });

        // Security: Ensure current user is the assigned agent
        if (order.deliveryAgent.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        order.status = status;
        if (status === 'delivered') {
            order.paymentStatus = 'paid'; // Assume paid on delivery if COD

            // --- CREATE PAYOUT RECORD ---
            const DriverPayout = require('../models/DriverPayout');
            const earning = 50; // Use your actual logic (e.g., base + surge + tip)

            await DriverPayout.create({
                driver: req.user._id,
                order: order._id,
                amount: earning,
                status: 'pending',
                dateProcessed: new Date()
            });
        }
        await order.save();

        res.status(200).json({ success: true, order });
    } catch (error) {
        console.error("Update Status Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// 4. Get Agent's Active Order
exports.getActiveOrder = async (req, res) => {
    try {
        const order = await Order.findOne({
            deliveryAgent: req.user._id,
            status: { $in: ['ready', 'out_for_delivery'] } // Active states
        }).populate('userId', 'username phone');

        if (!order) return res.status(200).json(null);

        // Format for UI
        const formatted = {
            id: order._id,
            restaurant: order.restaurant,
            customer: order.userId ? order.userId.username : "Customer",
            address: `${order.address.street}, ${order.address.city}`,
            pickup: "Restaurant",
            drop: `${order.address.street}, ${order.address.city}`,
            distance: 3.2,
            earning: 50,
            surgeBonus: 0,
            status: order.status,
            items: order.items.map(i => ({ name: i.name, qty: i.quantity }))
        };

        res.status(200).json(formatted);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 5. Get History / Earnings
exports.getHistory = async (req, res) => {
    try {
        const orders = await Order.find({
            deliveryAgent: req.user._id,
            status: 'delivered'
        }).sort({ updatedAt: -1 });

        const totalEarnings = orders.length * 50; // Mock calculation

        res.status(200).json({
            count: orders.length,
            earnings: totalEarnings,
            history: orders
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
