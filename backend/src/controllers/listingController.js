const Listing = require('../models/Listing');
const Reservation = require('../models/Reservation');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/listings?search=&category=&condition=&minPrice=&maxPrice=&sort=
exports.getListings = asyncHandler(async (req, res) => {
  const { search, q, category, condition, minPrice, maxPrice, sort } = req.query;
  const filter = {};

  const keyword = search || q;
  if (keyword) filter.title = { $regex: escapeRegex(keyword), $options: 'i' };
  if (category) filter.category = category;
  if (condition) filter.condition = condition;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };

  const listings = await Listing.find(filter)
    .sort(sortOption)
    .populate('seller', 'name');
  res.json(listings);
});

// GET /api/listings/mine
exports.getMyListings = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ seller: req.user._id })
    .sort({ createdAt: -1 })
    .populate('seller', 'name');
  res.json(listings);
});

// GET /api/listings/:id
exports.getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('seller', 'name');
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json(listing);
});

// POST /api/listings
exports.createListing = asyncHandler(async (req, res) => {
  const { title, description, price, quantity, category, condition, imageUrl } = req.body;
  const listing = await Listing.create({
    title, description, price, quantity, category, condition, imageUrl,
    seller: req.user._id,   // seller always comes from the token
  });
  res.status(201).json(listing);
});

// PUT /api/listings/:id   (full form or partial, e.g. { status: 'sold' })
exports.updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  const isOwner = listing.seller.equals(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You can only edit your own listings' });
  }

  const allowed = ['title', 'description', 'price', 'quantity', 'category', 'condition', 'imageUrl', 'status'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  });

  // Keep status in sync when the seller changes the quantity (and did not set a status)
  if (req.body.quantity !== undefined && req.body.status === undefined) {
    if (listing.quantity === 0 && listing.status === 'available') listing.status = 'reserved';
    else if (listing.quantity > 0 && listing.status === 'reserved') listing.status = 'available';
  }

  await listing.save();
  res.json(listing);
});

// DELETE /api/listings/:id
exports.deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  const isOwner = listing.seller.equals(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You can only delete your own listings' });
  }

  await Reservation.deleteMany({ listing: listing._id });
  await listing.deleteOne();
  res.json({ message: 'Listing deleted' });
});