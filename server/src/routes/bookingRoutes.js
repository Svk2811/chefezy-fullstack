const router = require('express').Router();
const {
  createBooking,
  getUserBookings,
  getChefBookings,
  assignChef,
  updateStatus,
  listAllBookings
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer'), createBooking);
router.get('/', protect, authorize('customer'), getUserBookings);
router.get('/chef', protect, authorize('chef'), getChefBookings);
router.get('/admin/all', protect, authorize('admin'), listAllBookings);
router.patch('/:id/assign', protect, authorize('admin'), assignChef);
router.patch('/:id/status', protect, updateStatus);

module.exports = router;
