const Listing = require('../models/Listing');
const Reservation = require('../models/Reservation');

// POST /api/reservations   { listing, message }
exports.createReservation = async (req, res, next) => {
  try {
    const { listing: listingId, message } = req.body;
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (listing.status !== 'available') {
      return res.status(400).json({ message: 'This item is not available anymore' });
    }
    if (listing.seller.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot reserve your own listing' });
    }
    const already = await Reservation.findOne({
      listing: listing._id,
      buyer: req.user._id,
      status: 'pending',
    });
    if (already) {
      return res.status(400).json({ message: 'You already have a pending request for this item' });
    }
    const reservation = await Reservation.create({
      listing: listing._id,
      buyer: req.user._id,
      message,
    });
    res.status(201).json(reservation);
  } catch (err) {
    next(err);
  }
};

// GET /api/reservations/mine       requests I made as a buyer
exports.myReservations = async (req, res, next) => {
  try {
    const list = await Reservation.find({ buyer: req.user._id })
      .populate('listing', 'title price status imageUrl')
      .sort('-createdAt');
    res.json(list);
  } catch (err) {
    next(err);
  }
};

// GET /api/reservations/incoming   requests on my listings, as a seller
exports.incomingReservations = async (req, res, next) => {
  try {
    const myListings = await Listing.find({ seller: req.user._id }).select('_id');
    const list = await Reservation.find({ listing: { $in: myListings.map((l) => l._id) } })
      .populate('listing', 'title price status')
      .populate('buyer', 'name email')
      .sort('-createdAt');
    res.json(list);
  } catch (err) {
    next(err);
  }
};

// PUT /api/reservations/:id   { status: 'accepted' | 'rejected' | 'cancelled' }
exports.updateReservation = async (req, res, next) => {
  try {
    const { status } = req.body;
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
    const listing = await Listing.findById(reservation.listing);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    const isSeller = listing.seller.equals(req.user._id);
    const isBuyer = reservation.buyer.equals(req.user._id);

    if (reservation.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be changed' });
    }

    if (status === 'accepted' || status === 'rejected') {
      if (!isSeller) return res.status(403).json({ message: 'Only the seller can do that' });
      if (status === 'accepted') {
        if (listing.status !== 'available') {
          return res.status(400).json({ message: 'Listing is not available anymore' });
        }
        listing.status = 'reserved';
        await listing.save();
      }
    } else if (status === 'cancelled') {
      if (!isBuyer) return res.status(403).json({ message: 'Only the buyer can cancel' });
    } else {
      return res.status(400).json({ message: 'Status must be accepted, rejected or cancelled' });
    }

    reservation.status = status;
    await reservation.save();
    res.json(reservation);
  } catch (err) {
    next(err);
  }
};
