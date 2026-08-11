const mongoose = require('mongoose');

const chefSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bio: { type: String, maxlength: 500, default: '' },
    specialties: [{ type: String, trim: true }],
    experienceYears: { type: Number, min: 0, default: 0 },
    hourlyRate: { type: Number, min: 0, required: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
    availabilityStatus: {
      type: String,
      enum: ['available', 'busy', 'offline'],
      default: 'offline'
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true, default: [0, 0] }, // [lng, lat]
      address: { type: String, default: '' }
    },
    isVerified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

chefSchema.index({ location: '2dsphere' });
chefSchema.index({ availabilityStatus: 1 });

module.exports = mongoose.model('Chef', chefSchema);
