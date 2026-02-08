const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // Changed from 'customerEmail' to 'userId' to match your system
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // --- NEW FIELD: Delivery Agent ---
  deliveryAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  // --- NEW FIELD: Restaurant ID for strict filtering ---
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  },

  // --- NEW FIELD: Restaurant Name (For simple filtering) ---
  restaurant: { type: String, required: true },

  // Stores a snapshot of the item details
  items: [{
    foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
    name: { type: String, required: true },  // Snapshot of name
    image: { type: String, required: true }, // Snapshot of image
    price: { type: Number, required: true }, // Snapshot of price
    quantity: { type: Number, required: true }
  }],

  // Money Flow
  totalAmount: { type: Number, required: true },
  deliveryFee: { type: Number, default: 40 },
  platformFee: { type: Number, default: 10 },

  // Payment Info
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['COD', 'Online', 'cod', 'upi', 'card', 'netbanking'],
    default: 'cod'
  },

  // Order Status
  status: {
    type: String,
    enum: ['placed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },

  // Address Object
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true }
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);