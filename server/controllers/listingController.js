const Listing = require('../models/Listing');
const Reservation = require('../models/Reservation');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  newest: '-createdAt',
  price_asc: 'price',
  price_desc: '-price',
};

// GET /api/listings?q=&category=&condition=&minPrice=&maxPrice=&sort=&mine=true
exports.getListings = async (req, res, next) => {
  try {
    const { q, category, condition, minPrice, maxPrice, sort, status, seller } = req.query;
    const filter = {};

    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }
    if (category) filter.category = category;
    if (condition) filter.condition = condition;
    if (status) filter.status = status;
    if (seller) filter.seller = seller;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const listings = await Listing.find(filter)
      .populate('seller', 'name email')
      .sort(SORTS[sort] || SORTS.newest);
    res.json(listings);
  } catch (err) {
    next(err);
  }
};

// GET /api/listings/:id
exports.getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('seller', 'name email');
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json(listing);
  } catch (err) {
    next(err);
  }
};

// POST /api/listings
exports.createListing = async (req, res, next) => {
  try {
    const { title, description, price, category, condition, imageUrl } = req.body;
    const listing = await Listing.create({
      title,
      description,
      price,
      category,
      condition,
      imageUrl,
      seller: req.user._id, // always the logged-in user
    });
    res.status(201).json(listing);
  } catch (err) {
    next(err);
  }
};

function canModify(user, listing) {
  return user.role === 'admin' || listing.seller.equals(user._id);
}

// PUT /api/listings/:id
exports.updateListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (!canModify(req.user, listing)) {
      return res.status(403).json({ message: 'You can only edit your own listings' });
    }
    const fields = ['title', 'description', 'price', 'category', 'condition', 'imageUrl', 'status'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) listing[f] = req.body[f];
    });
    await listing.save(); // runs the schema validation
    res.json(listing);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/listings/:id
exports.deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (!canModify(req.user, listing)) {
      return res.status(403).json({ message: 'You can only delete your own listings' });
    }
    await Reservation.deleteMany({ listing: listing._id });
    await listing.deleteOne();
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    next(err);
  }
};
