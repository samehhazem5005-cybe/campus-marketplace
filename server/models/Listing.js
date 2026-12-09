const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    category: {
      type: String,
      enum: ['books', 'electronics', 'lab-equipment', 'notes', 'other'],
      default: 'other',
    },
    condition: { type: String, enum: ['new', 'like-new', 'good', 'fair'], default: 'good' },
    imageUrl: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', listingSchema);
