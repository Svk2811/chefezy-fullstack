const Chef = require('../models/Chef');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc  Create or update the logged-in user's chef profile
// @route POST /api/chefs/profile
// @access Private (chef role)
exports.upsertProfile = asyncHandler(async (req, res) => {
  const { bio, specialties, experienceYears, hourlyRate, lng, lat, address } = req.body;

  if (hourlyRate === undefined || lng === undefined || lat === undefined) {
    return res.status(400).json({ success: false, message: 'hourlyRate, lng and lat are required' });
  }

  const update = {
    user: req.user._id,
    bio,
    specialties,
    experienceYears,
    hourlyRate,
    location: { type: 'Point', coordinates: [Number(lng), Number(lat)], address: address || '' }
  };

  const chef = await Chef.findOneAndUpdate({ user: req.user._id }, update, {
    new: true,
    upsert: true,
    runValidators: true
  });

  res.json({ success: true, data: chef });
});

// @desc  Update availability status
// @route PATCH /api/chefs/availability
// @access Private (chef role)
exports.updateAvailability = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['available', 'busy', 'offline'].includes(status)) {
    return res.status(400).json({ success: false, message: 'status must be available, busy, or offline' });
  }

  const chef = await Chef.findOneAndUpdate(
    { user: req.user._id },
    { availabilityStatus: status },
    { new: true }
  );

  if (!chef) {
    return res.status(404).json({ success: false, message: 'Chef profile not found' });
  }

  res.json({ success: true, data: chef });
});

// @desc  Find nearby available chefs
// @route GET /api/chefs/nearby?lng=..&lat=..&maxDistanceKm=10
// @access Public
exports.getNearbyChefs = asyncHandler(async (req, res) => {
  const { lng, lat, maxDistanceKm = 10, limit = 20 } = req.query;

  const query = { availabilityStatus: 'available' };

  if (lng !== undefined && lat !== undefined) {
    query.location = {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(maxDistanceKm) * 1000
      }
    };
  }

  const chefs = await Chef.find(query)
    .populate('user', 'name email phone')
    .limit(Math.min(Number(limit), 50));

  res.json({ success: true, count: chefs.length, data: chefs });
});

// @desc  Admin: list all chefs
// @route GET /api/chefs
// @access Private (admin)
exports.listChefs = asyncHandler(async (req, res) => {
  const chefs = await Chef.find().populate('user', 'name email phone role');
  res.json({ success: true, count: chefs.length, data: chefs });
});
