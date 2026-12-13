const Reservation = require('../models/Reservation');
const Listing = require('../models/Listing');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/reservations   body: { listing, message }
exports.createReservation = asyncHandler(async (req, res) => {
  const listingId = req.body.listing || req.body.listingId;
  const { message } = req.body;
  if (!listingId) return res.status(400).json({ message: 'listing is required' });

  const listing = await Listing.findById(listingId);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  if (listing.seller.equals(req.user._id)) {
    return res.status(400).json({ message: 'You cannot reserve your own listing' });
  }
  if (listing.status === 'sold') {
    return res.status(400).json({ message: 'This listing has been sold' });
  }
  if (listing.quantity < 1 || listing.status !== 'available') {
    return res.status(400).json({ message: 'Out of stock' });
  }

  const existing = await Reservation.findOne({
    listing: listingId, buyer: req.user._id, status: 'pending',
  });
  if (existing) {
    return res.status(409).json({ message: 'You already have a pending request for this listing' });
  }

  // buyer always comes from the token
  const reservation = await Reservation.create({
    listing: listingId, buyer: req.user._id, message,
  });
  res.status(201).json(reservation);
});

// GET /api/reservations/mine
exports.getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ buyer: req.user._id })
    .populate('listing', 'title price status images imageUrl')
    .sort({ createdAt: -1 });
  res.json(reservations);
});

// GET /api/reservations/incoming
exports.getIncomingReservations = asyncHandler(async (req, res) => {
  const myListings = await Listing.find({ seller: req.user._id }).select('_id');
  const ids = myListings.map((l) => l._id);

  const reservations = await Reservation.find({ listing: { $in: ids } })
    .populate('listing', 'title images imageUrl')
    .populate('buyer', 'name')
    .sort({ createdAt: -1 });
  res.json(reservations);
});

// PATCH /api/reservations/:id   body: { status: 'accepted' | 'rejected' | 'cancelled' }
exports.updateReservationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['accepted', 'rejected', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Status must be accepted, rejected or cancelled' });
  }

  const reservation = await Reservation.findById(req.params.id).populate('listing');
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

  if (reservation.status !== 'pending') {
    return res.status(400).json({ message: `Reservation is already ${reservation.status}` });
  }

  if (status === 'cancelled') {
    // only the buyer can cancel
    if (!reservation.buyer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the buyer can cancel' });
    }
  } else {
    // only the seller can accept or reject
    if (!reservation.listing.seller.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the seller can do this' });
    }

    if (status === 'accepted') {
      // Atomically take one unit, only if the listing is still in stock
      const updated = await Listing.findOneAndUpdate(
        { _id: reservation.listing._id, status: 'available', quantity: { $gt: 0 } },
        { $inc: { quantity: -1 } },
        { new: true }
      );
      if (!updated) {
        return res.status(400).json({ message: 'Out of stock' });
      }
      // last unit taken -> mark the listing as reserved
      if (updated.quantity === 0) {
        updated.status = 'reserved';
        await updated.save();
      }
    }
  }

  reservation.status = status;
  await reservation.save();
  res.json(reservation);
});