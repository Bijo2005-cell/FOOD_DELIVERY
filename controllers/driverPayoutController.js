const DriverPayout = require('../models/DriverPayout');

// Create a Payout Record
exports.createPayout = async (req, res) => {
    try {
        const newPayout = new DriverPayout(req.body);
        const savedPayout = await newPayout.save();
        res.status(201).json(savedPayout);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Payout History for a Driver
exports.getDriverHistory = async (req, res) => {
    try {
        const history = await DriverPayout.find({ driverId: req.params.driverId });
        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};