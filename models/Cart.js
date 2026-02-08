const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  // This stores the Customer ID
  userId: { 
    type: String, 
    required: true,
    ref: 'User' 
  },
  items: [
    {
      // This stores the Food ID
      foodId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Food',
        required: true 
      },
      title: { type: String },
      price: { type: Number, required: true },
      image: { type: String },
      quantity: { type: Number, required: true },
      isVeg: { type: Boolean }
    }
  ],
  totalBill: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);