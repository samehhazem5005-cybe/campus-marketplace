const router = require('express').Router();
const c = require('../controllers/listingController');
const { protect } = require('../middleware/auth');

router.get('/', c.getListings); // public: anyone can browse
router.get('/:id', c.getListing);
router.post('/', protect, c.createListing);
router.put('/:id', protect, c.updateListing);
router.delete('/:id', protect, c.deleteListing);

module.exports = router;
