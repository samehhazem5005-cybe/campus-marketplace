const express = require('express');
const {
  createReservation,
  getMyReservations,
  getIncomingReservations,
  updateReservationStatus,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', createReservation);
router.get('/mine', getMyReservations);
router.get('/incoming', getIncomingReservations);
router.patch('/:id', updateReservationStatus);

module.exports = router;