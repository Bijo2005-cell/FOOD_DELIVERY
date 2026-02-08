const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  title: { type: String, required: true }, // Matches 'name' in frontend
  description: { type: String },           // Matches 'desc' in frontend
  price: { type: Number, required: true },
  oldPrice: { type: Number },              // Added this
  imageUrl: { type: String },              // Matches 'image' in frontend
  category: { type: String },              // e.g., "Biryani", "Sadhya"
  type: { type: String },                  // e.g., "Veg", "Non-Veg"
  rating: { type: Number, default: 0 },    // Added rating
  restaurant: { type: String },            // Changed to String to match your filter logic
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);