const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  // 1. Match 'name' from your Database (Compass screenshot)
  name: { type: String, required: true },

  // 2. Match 'location' string from your Database
  location: { type: String },

  // 3. CRITICAL FIX: Change 'owner' to String. 
  // If you leave this as ObjectId, the app crashes when it sees "Ravi Pillai".
  owner: { type: String }, // Fixed: Changed to String to prevent ObjectId casting errors 

  // 4. Match other fields exactly as they appear in Compass
  status: { type: String },
  rating: { type: Number },
  orders: { type: Number },
  revenue: { type: String }, // Keeping as String to match "₹3.5L"
  joined: { type: String },

  // Optional fields
  imageUrl: { type: String },
  pickup: { type: Boolean, default: true },
  delivery: { type: Boolean, default: true },
  isOpen: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);