const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: { type: String, required: true }, // snapshot at order time
    price: { type: Number, required: true }, // snapshot at order time
    prepTimeMinutes: { type: Number, required: true }, // snapshot at order time
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: {
      type: [orderItemSchema],
      validate: (v) => Array.isArray(v) && v.length > 0,
    },
    totalAmount: { type: Number, required: true, min: 0 },

    status: {
      type: String,
      enum: ['pending', 'preparing', 'ready', 'collected', 'cancelled'],
      default: 'pending',
    },

    // Short human-friendly code the student shows at the counter
    tokenNumber: { type: String, unique: true },

    // Timestamps for analytics / fulfilment tracking
    placedAt: { type: Date, default: Date.now },
    preparingAt: { type: Date, default: null },
    readyAt: { type: Date, default: null },
    collectedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },

    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

// Fast lookups for the live queue / kanban board
orderSchema.index({ status: 1, placedAt: 1 });
orderSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
