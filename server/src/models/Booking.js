const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    chef: { type: mongoose.Schema.Types.ObjectId, ref: 'Chef', default: null },
    serviceType: {
      type: String,
      enum: ['immediate', 'regular', 'party', 'special-diet'],
      required: true
    },
    scheduledFor: { type: Date }, // null/undefined for immediate requests
    location: {
      address: { type: String, required: true },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      }
    },
    notes: { type: String, maxlength: 500, default: '' },
    status: {
      type: String,
      enum: ['pending', 'assigned', 'in-progress', 'completed', 'cancelled'],
      default: 'pending'
    },
    totalAmount: { type: Number, required: true, min: 0 },
    cancelReason: { type: String, default: '' }
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1, createdAt: -1 });
bookingSchema.index({ chef: 1, status: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
