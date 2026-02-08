const Food = require('../models/Food');

// Add a new Food Item
exports.addFood = async (req, res) => {
    try {
        const newFood = new Food(req.body);
        const savedFood = await newFood.save();
        res.status(201).json(savedFood);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Food Items by Restaurant ID
exports.getFoodByRestaurant = async (req, res) => {
    try {
        const foodList = await Food.find({ restaurantId: req.params.restaurantId });
        res.status(200).json(foodList);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Food (For search or filtering)
exports.getAllFood = async (req, res) => {
    try {
        const food = await Food.find();
        res.status(200).json(food);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};