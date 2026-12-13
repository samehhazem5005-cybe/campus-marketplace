const express = require('express');
const {
  getListings,
  getMyListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
} = require('../controllers/listingController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', getListings);                 // public: browse, search, filter, sort
router.get('/mine', protect, getMyListings);  // must be before /:id
router.get('/:id', optionalAuth, getListing); // public, but the phone number is only sent to logged-in users
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.delete('/:id', protect, deleteListing);

module.exports = router;