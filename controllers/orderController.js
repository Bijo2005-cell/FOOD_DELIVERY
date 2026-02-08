const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const Restaurant = require('../models/Restaurant'); // Import Restaurant model

exports.createOrder = async (req, res) => {
    // 1. Get userId from token (Secure)
    const userId = req.user._id;
    const { address, paymentMethod } = req.body;

    console.log("Creating Order for User:", userId);

    try {
        const cart = await Cart.findOne({ userId }).populate('items.foodId');
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }
        const orderItems = cart.items.map(item => ({
            foodId: item.foodId._id,
            name: item.title || item.foodId.title,
            image: item.image || item.foodId.imageUrl,
            price: item.price,
            quantity: item.quantity
        }));
        let subtotal = cart.totalBill;
        if (!subtotal || subtotal === 0) {
            subtotal = orderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        }
        const deliveryFee = 40;
        const platformFee = 10;
        const tax = subtotal * 0.05;
        const totalAmount = subtotal + deliveryFee + tax + platformFee;

        // Determine restaurant name from cart items
        let restaurantName = "Unknown Restaurant";
        if (cart.items.length > 0 && cart.items[0].foodId && cart.items[0].foodId.restaurant) {
            restaurantName = cart.items[0].foodId.restaurant.trim();
        }

        console.log(`[Order] Detected Restaurant Name from Cart: '${restaurantName}'`);

        // Find the restaurant ID based on the name
        let restaurantId = null;
        if (restaurantName !== "Unknown Restaurant") {
            // 1. Try Exact Match (Case Insensitive)
            let escapedName = restaurantName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            let restaurantRegex = new RegExp(`^${escapedName}$`, 'i');
            let restaurantDoc = await Restaurant.findOne({ name: { $regex: restaurantRegex } });

            // 2. If not found, try stripping parentheses content (e.g., "Hotel Annapoorna (Veg)" -> "Hotel Annapoorna")
            if (!restaurantDoc) {
                const cleanName = restaurantName.replace(/\s*\(.*?\)\s*/g, '').trim();
                // Ensure we don't just search empty string or same name again needlessly
                if (cleanName && cleanName !== restaurantName) {
                    console.log(`[Order] Exact match failed. Trying cleaned name: '${cleanName}'`);
                    escapedName = cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    restaurantRegex = new RegExp(`^${escapedName}$`, 'i');
                    restaurantDoc = await Restaurant.findOne({ name: { $regex: restaurantRegex } });
                }
            }

            if (restaurantDoc) {
                restaurantId = restaurantDoc._id;
                console.log(`[Order] Successfully linked to Restaurant ID: ${restaurantId} (${restaurantDoc.name})`);
            } else {
                console.warn(`[Order] WARNING: Restaurant not found for name: '${restaurantName}'. Order will not include restaurantId.`);
            }
        }

        const newOrder = await Order.create({
            userId: userId,
            items: orderItems,
            restaurant: restaurantName, // Keep name for legacy support
            restaurantId: restaurantId, // Save ID for new filtering
            totalAmount: totalAmount,
            deliveryFee,
            platformFee,
            address: address,
            paymentMethod: paymentMethod,
            paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
            status: 'placed'
        });

        console.log("Order Created Successfully:", newOrder._id);

        await Payment.create({
            orderId: newOrder._id,
            userId: userId,
            amount: totalAmount,
            paymentMethod: paymentMethod,
            status: paymentMethod === 'cod' ? 'pending' : 'completed',
            transactionId: paymentMethod === 'cod' ? `COD-${Date.now()}` : `TXN-${Date.now()}`
        });
        await Cart.findOneAndDelete({ userId });
        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            orderId: newOrder._id,
            order: newOrder
        });
    } catch (error) {
        console.error("Order Error:", error);
        res.status(500).json({ message: error.message });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('userId', 'username email')
            .populate('deliveryAgent', 'username phone');
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Security Check: Only allow Owner or Admin/Restaurant
        if (order.userId._id.toString() !== req.user._id.toString() && req.user.role === 'customer') {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }

        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getUserOrders = async (req, res) => {
    try {
        // Securely get orders for the logged-in user
        const orders = await Order.find({ userId: req.user._id })
            .sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true }
        );
        res.status(200).json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};