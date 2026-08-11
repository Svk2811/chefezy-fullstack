const Booking = require('../models/Booking');
const Chef = require('../models/Chef');
const asyncHandler = require('../utils/asyncHandler');

// @desc  Create a booking request
// @route POST /api/bookings
// @access Private (customer)
exports.createBooking = asyncHandler(async (req, res) => {
  const { serviceType, address, lat, lng, notes, totalAmount, scheduledFor } = req.body;

  if (!serviceType || !address || lat === undefined || lng === undefined || totalAmount === undefined) {
    return res.status(400).json({
      success: false,
      message: 'serviceType, address, lat, lng and totalAmount are required'
    });
  }

  const booking = await Booking.create({
    customer: req.user._id,
    serviceType,
    location: { address, coordinates: { lat, lng } },
    notes,
    totalAmount,
    scheduledFor: serviceType === 'immediate' ? undefined : scheduledFor
  });

  res.status(201).json({ success: true, data: booking });
});

// @desc  Get bookings for the logged-in customer
// @route GET /api/bookings
// @access Private (customer)
exports.getUserBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ customer: req.user._id })
    .sort({ createdAt: -1 })
    .populate({ path: 'chef', populate: { path: 'user', select: 'name phone' } });

  res.json({ success: true, count: bookings.length, data: bookings });
});

// @desc  Get bookings assigned to the logged-in chef
// @route GET /api/bookings/chef
// @access Private (chef)
exports.getChefBookings = asyncHandler(async (req, res) => {
  const chefProfile = await Chef.findOne({ user: req.user._id });
  if (!chefProfile) {
    return res.status(404).json({ success: false, message: 'Chef profile not found' });
  }

  const bookings = await Booking.find({ chef: chefProfile._id })
    .sort({ createdAt: -1 })
    .populate('customer', 'name phone');

  res.json({ success: true, count: bookings.length, data: bookings });
});

// @desc  Admin/chef: assign a chef to a pending booking
// @route PATCH /api/bookings/:id/assign
// @access Private (admin)
exports.assignChef = asyncHandler(async (req, res) => {
  const { chefId } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }
  if (booking.status !== 'pending') {
    return res.status(409).json({ success: false, message: `Cannot assign a chef to a ${booking.status} booking` });
  }

  const chef = await Chef.findById(chefId);
  if (!chef) {
    return res.status(404).json({ success: false, message: 'Chef not found' });
  }

  booking.chef = chef._id;
  booking.status = 'assigned';
  await booking.save();

  res.json({ success: true, data: booking });
});

// @desc  Update booking status (chef progresses the job, or customer/admin cancels)
// @route PATCH /api/bookings/:id/status
// @access Private
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, cancelReason } = req.body;
  const validTransitions = ['assigned', 'in-progress', 'completed', 'cancelled'];

  if (!validTransitions.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }

  // Only the owning customer, the assigned chef, or an admin may update
  const isOwner = booking.customer.equals(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin && req.user.role !== 'chef') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this booking' });
  }

  booking.status = status;
  if (status === 'cancelled') booking.cancelReason = cancelReason || '';
  await booking.save();

  res.json({ success: true, data: booking });
});

// @desc  Admin: list all bookings (with optional status filter)
// @route GET /api/bookings/admin/all
// @access Private (admin)
exports.listAllBookings = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const bookings = await Booking.find(filter)
    .sort({ createdAt: -1 })
    .populate('customer', 'name email phone')
    .populate({ path: 'chef', populate: { path: 'user', select: 'name phone' } });

  res.json({ success: true, count: bookings.length, data: bookings });
});
