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

router.get('/', getListings);
router.get('/mine', protect, getMyListings);
router.get('/:id', optionalAuth, getListing);
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.delete('/:id', protect, deleteListing);

module.exports = router;