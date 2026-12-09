const router = require('express').Router();
const { listUsers } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, listUsers);

module.exports = router;
