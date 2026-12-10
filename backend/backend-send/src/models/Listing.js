const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], maxlength: 100, trim: true },
  description: { type: String, maxlength: 1000, default: '' },
  price: { type: Number, required: [true, 'Price is required'], min: 0 },
  category: {
    type: String,
    enum: ['books', 'electronics', 'lab-equipment', 'notes', 'other'],
    required: [true, 'Category is required'],
  },
  condition: {
    type: String,
    enum: ['new', 'like-new', 'good', 'fair'],
    required: [true, 'Condition is required'],
  },
  imageUrl: { type: String, default: '' },
  status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Listing', listingSchema);