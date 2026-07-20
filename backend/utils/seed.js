require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Book = require('../models/Book');
const Member = require('../models/Member');

const run = async () => {
  await connectDB();

  const adminEmail = 'admin@example.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'Library Admin',
      email: adminEmail,
      password: 'admin123',
      role: 'admin',
    });
    console.log(`Created admin login -> ${adminEmail} / admin123`);
  } else {
    console.log('Admin user already exists, skipping.');
  }

  const bookCount = await Book.countDocuments();
  if (bookCount === 0) {
    await Book.insertMany([
      {
        title: 'Clean Code',
        author: 'Robert C. Martin',
        isbn: '9780132350884',
        genre: 'Technology',
        publisher: 'Prentice Hall',
        publishedYear: 2008,
        shelfLocation: 'A-12',
        totalCopies: 4,
        availableCopies: 4,
        price: 45,
      },
      {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        isbn: '9780547928227',
        genre: 'Fiction',
        publisher: 'Houghton Mifflin',
        publishedYear: 1937,
        shelfLocation: 'B-04',
        totalCopies: 3,
        availableCopies: 3,
        price: 15,
      },
      {
        title: 'Sapiens',
        author: 'Yuval Noah Harari',
        isbn: '9780062316097',
        genre: 'History',
        publisher: 'Harper',
        publishedYear: 2015,
        shelfLocation: 'C-08',
        totalCopies: 2,
        availableCopies: 2,
        price: 22,
      },
      {
        title: 'Atomic Habits',
        author: 'James Clear',
        isbn: '9780735211292',
        genre: 'Self-Help',
        publisher: 'Avery',
        publishedYear: 2018,
        shelfLocation: 'D-01',
        totalCopies: 5,
        availableCopies: 5,
        price: 18,
      },
    ]);
    console.log('Seeded sample books.');
  } else {
    console.log('Books already exist, skipping.');
  }

  const memberCount = await Member.countDocuments();
  if (memberCount === 0) {
    await Member.insertMany([
      {
        membershipId: 'LIB-0001',
        name: 'Ayesha Khan',
        email: 'ayesha@example.com',
        phone: '+92-300-1234567',
        membershipType: 'Student',
        status: 'Active',
      },
      {
        membershipId: 'LIB-0002',
        name: 'Bilal Ahmed',
        email: 'bilal@example.com',
        phone: '+92-301-9876543',
        membershipType: 'Faculty',
        status: 'Active',
      },
    ]);
    console.log('Seeded sample members.');
  } else {
    console.log('Members already exist, skipping.');
  }

  // Show all users in database
  const users = await User.find({}, {
    name: 1,
    email: 1,
    role: 1,
  });

  console.log("===== USERS IN DATABASE =====");
  console.log(users);

  await mongoose.disconnect();
  console.log('Seeding complete.');
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});