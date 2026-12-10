const express = require('express');
const {
  createReservation,
  getMyReservations,
  getIncomingReservations,
  updateReservationStatus,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);   // every reservation route requires login

router.post('/', createReservation);
router.get('/mine', getMyReservations);           // before /:id
router.get('/incoming', getIncomingReservations); // before /:id
router.patch('/:id', updateReservationStatus);

module.exports = router;