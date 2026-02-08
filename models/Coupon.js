const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true }, // e.g., "KERALA50"
  discountPercent: { type: Number, required: true }, // e.g., 20
  maxDiscount: { type: Number }, // e.g., Max 100 Rs off
  expirationDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('Coupon', couponSchema);