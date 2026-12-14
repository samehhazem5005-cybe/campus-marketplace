const mongoose = require('mongoose');

const MAX_IMAGES = 5;
const IMAGE_PATTERN = /^(https?:\/\/|\/uploads\/)\S+$/i;

const EG_MOBILE = /^(?:\+?20|0)?1[0125]\d{8}$/;
const INTERNATIONAL = /^\+\d{8,15}$/;

const normalizePhone = (value) =>
  typeof value === 'string' ? value.replace(/[\s\-().]/g, '').replace(/^00/, '+') : value;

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

  phone: {
    type: String,
    trim: true,
    set: normalizePhone,
    required: [function () { return this.isNew; }, 'Phone number is required'],
    validate: {
      validator: (v) => v === undefined || v === '' || EG_MOBILE.test(v) || INTERNATIONAL.test(v),
      message: 'Enter a valid phone number, for example 01012345678',
    },
  },

  images: {
    type: [{ type: String, trim: true, match: [IMAGE_PATTERN, 'Each photo must be a valid image link'] }],
    validate: {
      validator: (arr) => arr.length <= MAX_IMAGES,
      message: `You can add at most ${MAX_IMAGES} photos`,
    },
  },

  imageUrl: { type: String, trim: true, default: '' },

  status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

listingSchema.pre('validate', function () {
  if ((!this.images || this.images.length === 0) && this.imageUrl) {
    this.images = [this.imageUrl];
  }
  if (this.isNew && (!this.images || this.images.length === 0)) {
    this.invalidate('images', 'At least one photo is required');
  }
  this.imageUrl = this.images && this.images.length ? this.images[0] : '';
});

listingSchema.index({ title: 'text' });
listingSchema.index({ category: 1, price: 1 });
listingSchema.index({ seller: 1 });
listingSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Listing', listingSchema);
module.exports.MAX_IMAGES = MAX_IMAGES;
