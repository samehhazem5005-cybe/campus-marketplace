const router = require('express').Router();
const c = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');

router.use(protect); // every reservation route needs login

router.post('/', c.createReservation);
router.get('/mine', c.myReservations);
router.get('/incoming', c.incomingReservations);
router.put('/:id', c.updateReservation);

module.exports = router;
