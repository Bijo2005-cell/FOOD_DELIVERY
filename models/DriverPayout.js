const mongoose = require('mongoose');

const driverPayoutSchema = new mongoose.Schema({
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' }, // Link to specific delivery
  amount: { type: Number, required: true }, // The Delivery Fee earned
  status: { type: String, enum: ['pending', 'paid'], default: 'pending' }, // Has Admin transferred it?
  dateProcessed: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('DriverPayout', driverPayoutSchema);