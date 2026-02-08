const Cart = require('../models/Cart');
const Food = require('../models/Food');

// --- ADD ITEM TO CART ---
// --- ADD ITEM TO CART ---
exports.addToCart = async (req, res) => {
    const { foodId, quantity } = req.body;
    const userId = req.user._id;

    // Debugging log
    console.log("Request received:", { userId, foodId, quantity });

    try {
        // 1. Check if a cart already exists for this customer
        let cart = await Cart.findOne({ userId });

        // 2. Fetch Food Details to ensure valid ID and get current price
        const foodItem = await Food.findById(foodId);
        if (!foodItem) {
            return res.status(404).json({ message: "Food not found" });
        }

        // 3. Create Cart Item Object
        const itemData = {
            foodId: foodItem._id,
            title: foodItem.title,
            price: foodItem.price,
            image: foodItem.imageUrl,
            quantity: quantity,
            isVeg: foodItem.type === 'Veg' || foodItem.type === 'veg'
        };

        if (cart) {
            // Cart exists -> Check if item exists in cart
            let itemIndex = cart.items.findIndex(p => p.foodId.toString() === foodId);

            if (itemIndex > -1) {
                // Item exists, update quantity
                cart.items[itemIndex].quantity += quantity;
            } else {
                // Item doesn't exist, push new item
                cart.items.push(itemData);
            }

            // Recalculate Total
            cart.totalBill = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
            await cart.save();
            return res.status(200).json(cart);

        } else {
            // No Cart exists -> Create New Cart with Customer ID
            const newCart = await Cart.create({
                userId,
                items: [itemData],
                totalBill: quantity * foodItem.price
            });
            return res.status(201).json(newCart);
        }
    } catch (error) {
        console.error("Save Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// --- GET CART ---
exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user._id });
        if (!cart) {
            // Return empty structure if no cart exists yet so frontend doesn't crash
            return res.status(200).json({ items: [], totalBill: 0 });
        }
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- REMOVE ITEM FROM CART ---
exports.removeFromCart = async (req, res) => {
    const { foodId } = req.body;
    const userId = req.user._id;

    try {
        let cart = await Cart.findOne({ userId });
        if (!cart) return res.status(404).json({ message: "Cart not found" });

        // Filter out the item to be removed
        cart.items = cart.items.filter(item => item.foodId.toString() !== foodId);

        // Recalculate Total Bill
        cart.totalBill = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

        await cart.save();
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- UPDATE QUANTITY (+/-) ---
exports.updateQuantity = async (req, res) => {
    const { foodId, action } = req.body; // action: 'increment' or 'decrement'
    const userId = req.user._id;

    try {
        let cart = await Cart.findOne({ userId });
        if (!cart) return res.status(404).json({ message: "Cart not found" });

        // Find the specific item in the cart array
        const itemIndex = cart.items.findIndex(item => item.foodId.toString() === foodId);

        if (itemIndex > -1) {
            let item = cart.items[itemIndex];

            if (action === 'increment') {
                item.quantity += 1;
            } else if (action === 'decrement') {
                item.quantity -= 1;
            }

            // Remove item automatically if quantity drops to 0
            if (item.quantity <= 0) {
                cart.items.splice(itemIndex, 1);
            }
        }

        // Recalculate Total
        cart.totalBill = cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

        await cart.save();
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};