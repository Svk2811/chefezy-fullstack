/**
 * Seeds demo/staging test accounts: one customer, one chef, one admin.
 * Intended for a TEST/STAGING database only — never run against production.
 *
 * Usage: node src/utils/seed.js
 * Requires MONGO_URI (and JWT_SECRET, though unused here) in your .env.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Chef = require('../models/Chef');

const DEMO_PASSWORD = 'ChefEzy@Demo123';

async function seed() {
  await connectDB();

  const accounts = [
    { name: 'Demo Customer', email: 'customer@demo.chefezy.test', phone: '9000000001', role: 'customer' },
    { name: 'Demo Chef', email: 'chef@demo.chefezy.test', phone: '9000000002', role: 'chef' },
    { name: 'Demo Admin', email: 'admin@demo.chefezy.test', phone: '9000000003', role: 'admin' }
  ];

  for (const acc of accounts) {
    let user = await User.findOne({ email: acc.email });
    if (!user) {
      user = await User.create({ ...acc, password: DEMO_PASSWORD });
      console.log(`Created ${acc.role}: ${acc.email}`);
    } else {
      console.log(`Already exists: ${acc.email}`);
    }

    if (acc.role === 'chef') {
      const existingChef = await Chef.findOne({ user: user._id });
      if (!existingChef) {
        await Chef.create({
          user: user._id,
          bio: 'Demo chef account for staging verification.',
          specialties: ['North Indian', 'Continental'],
          experienceYears: 4,
          hourlyRate: 499,
          availabilityStatus: 'available',
          location: { type: 'Point', coordinates: [77.5946, 12.9716], address: 'Demo location, Bengaluru' }
        });
        console.log('Created chef profile for demo chef');
      }
    }
  }

  console.log('\nDemo credentials (staging only — do not reuse in production):');
  console.log(`  Password for all demo accounts: ${DEMO_PASSWORD}`);
  accounts.forEach((a) => console.log(`  ${a.role}: ${a.email}`));

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
