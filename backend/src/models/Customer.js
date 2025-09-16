const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  totalSpend: {
    type: Number,
    default: 0,
    min: 0
  },
  visits: {
    type: Number,
    default: 0,
    min: 0
  },
  lastOrderAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for better query performance
customerSchema.index({ totalSpend: 1 });
customerSchema.index({ visits: 1 });
customerSchema.index({ lastOrderAt: 1 });
customerSchema.index({ isActive: 1 });

module.exports = mongoose.model('Customer', customerSchema);
