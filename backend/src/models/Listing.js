const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], maxlength: 100, trim: true },
  description: { type: String, maxlength: 1000, default: '' },
  price: { type: Number, required: [true, 'Price is required'], min: 0 },
  quantity: {
    type: Number,
    default: 1,
    min: [0, 'Quantity cannot be negative'],
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be a whole number',
    },
  },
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
  imageUrl: {
    type: String,
    required: [true, 'A photo is required'],
    trim: true,
    match: [/^(https?:\/\/|\/uploads\/)\S+$/i, 'Photo must be a valid image link'],
  },
  status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

listingSchema.index({ title: 'text' });
listingSchema.index({ category: 1, price: 1 });
listingSchema.index({ seller: 1 });

module.exports = mongoose.model('Listing', listingSchema);