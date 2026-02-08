require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // Ensure path is correct
const connectDB = require('./config/database');

const seedAdmin = async () => {
  await connectDB();

  const email = 'tom@gmail.com';
  const plainPassword = 'Tom123';

  // 1. Generate new hash
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(plainPassword, salt);

  // 2. Update the user
  const updatedUser = await User.findOneAndUpdate(
    { email: email },
    { 
      password: hashedPassword,
      role: 'admin' // Ensure role is definitely admin
    },
    { new: true }
  );

  if (updatedUser) {
    console.log(`✅ Success! User ${email} password reset to "${plainPassword}"`);
  } else {
    console.log(`❌ User ${email} not found in database.`);
  }

  process.exit();
};

seedAdmin();