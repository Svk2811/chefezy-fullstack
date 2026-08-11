const router = require('express').Router();
const {
  upsertProfile,
  updateAvailability,
  getNearbyChefs,
  listChefs
} = require('../controllers/chefController');
const { protect, authorize } = require('../middleware/auth');

router.get('/nearby', getNearbyChefs); // public: browse available chefs
router.get('/', protect, authorize('admin'), listChefs);
router.post('/profile', protect, authorize('chef'), upsertProfile);
router.patch('/availability', protect, authorize('chef'), updateAvailability);

module.exports = router;
