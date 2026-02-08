// Make sure you have renamed Doupon.js to Coupon.js in your models folder
const Coupon = require('../models/Coupon');

// Create a new Coupon
exports.createCoupon = async (req, res) => {
    try {
        const newCoupon = new Coupon(req.body);
        const savedCoupon = await newCoupon.save();
        res.status(201).json(savedCoupon);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Verify/Get Coupon by Code
exports.verifyCoupon = async (req, res) => {
    try {
        const { code } = req.body;
        // Find the coupon that matches the code provided in the request
        const coupon = await Coupon.findOne({ code: code });
        
        if (!coupon) {
            return res.status(404).json({ message: "Invalid Coupon Code" });
        }
        
        // Optional: Add logic here to check expiration date
        // if (new Date() > coupon.expiryDate) {
        //    return res.status(400).json({ message: "Coupon has expired" });
        // }
        
        res.status(200).json(coupon);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Coupons (Optional - useful for admin panel)
exports.getAllCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find();
        res.status(200).json(coupons);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};