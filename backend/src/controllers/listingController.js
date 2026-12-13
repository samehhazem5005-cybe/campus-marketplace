const Listing = require('../models/Listing');
const Reservation = require('../models/Reservation');
const asyncHandler = require('../utils/asyncHandler');
const { deleteLocalImages } = require('../utils/files');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Turns whatever the client sent into a clean array of unique image links
const cleanImages = (value) => {
  if (!Array.isArray(value)) return null;
  return [...new Set(value.filter((u) => typeof u === 'string').map((u) => u.trim()).filter(Boolean))];
};

// GET /api/listings?search=&category=&condition=&status=&minPrice=&maxPrice=&sort=
exports.getListings = asyncHandler(async (req, res) => {
  const { search, q, category, condition, status, minPrice, maxPrice, sort } = req.query;
  const filter = {};

  const keyword = search || q;
  if (keyword) {
    const rx = { $regex: escapeRegex(String(keyword)), $options: 'i' };
    filter.$or = [{ title: rx }, { description: rx }];   // match the title or the description
  }
  if (category) filter.category = category;
  if (condition) filter.condition = condition;
  if (status) filter.status = status;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };

  const listings = await Listing.find(filter)
    .select('-phone')                      // the phone number is never part of the public list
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

// GET /api/listings/:id   (the phone number is only included when the caller is logged in)
exports.getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id)
    .select(req.user ? '' : '-phone')
    .populate('seller', 'name');
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json(listing);
});

// POST /api/listings
exports.createListing = asyncHandler(async (req, res) => {
  const { title, description, price, quantity, category, condition, phone, imageUrl } = req.body;
  const images = cleanImages(req.body.images) ?? (imageUrl ? [imageUrl] : []);

  const listing = await Listing.create({
    title, description, price, quantity, category, condition, phone, images,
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

  const allowed = ['title', 'description', 'price', 'quantity', 'category', 'condition', 'phone', 'status'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) listing[field] = req.body[field];
  });

  // Photos: remember which ones were removed so their files can be deleted after a successful save
  const oldImages = [...(listing.images || [])];
  const newImages = cleanImages(req.body.images);
  if (newImages) {
    if (newImages.length === 0) {
      return res.status(400).json({ message: 'At least one photo is required' });
    }
    listing.images = newImages;
  }

  // Keep status in sync when the seller changes the quantity (and did not set a status)
  if (req.body.quantity !== undefined && req.body.status === undefined) {
    if (listing.quantity === 0 && listing.status === 'available') listing.status = 'reserved';
    else if (listing.quantity > 0 && listing.status === 'reserved') listing.status = 'available';
  }

  await listing.save();
  if (newImages) deleteLocalImages(oldImages.filter((u) => !listing.images.includes(u)));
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

  const images = [...(listing.images || [])];
  if (listing.imageUrl) images.push(listing.imageUrl);

  await Reservation.deleteMany({ listing: listing._id });
  await listing.deleteOne();
  deleteLocalImages(images);   // free the disk space used by this listing's photos
  res.json({ message: 'Listing deleted' });
});