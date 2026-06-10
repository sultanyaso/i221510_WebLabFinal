require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Book = require('./models/Book');
const connectDB = require('./config/database');

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@library.com',
    password: 'Admin@123',
    role: 'admin',
    status: 'active',
  },
  {
    name: 'Library Staff',
    email: 'librarian@library.com',
    password: 'Lib@1234',
    role: 'librarian',
    status: 'active',
  },
];

const seedBooks = [
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '978-0-7432-7356-5',
    genre: 'Fiction',
    description: 'A story of the fabulously wealthy Jay Gatsby.',
    totalCopies: 5,
    availableCopies: 5,
    publishedYear: 1925,
    publisher: 'Scribner',
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '978-0-06-112008-4',
    genre: 'Fiction',
    description: 'A novel about racial injustice and childhood in Alabama.',
    totalCopies: 3,
    availableCopies: 3,
    publishedYear: 1960,
    publisher: 'J. B. Lippincott & Co.',
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0-13-235088-4',
    genre: 'Technology',
    description: 'A handbook of agile software craftsmanship.',
    totalCopies: 4,
    availableCopies: 4,
    publishedYear: 2008,
    publisher: 'Prentice Hall',
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '978-0-45-228285-3',
    genre: 'Dystopian Fiction',
    description: 'A dystopian novel set in a totalitarian society.',
    totalCopies: 6,
    availableCopies: 6,
    publishedYear: 1949,
    publisher: 'Secker & Warburg',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    isbn: '978-0-20-161622-4',
    genre: 'Technology',
    description: 'From journeyman to master – a guide to software development.',
    totalCopies: 2,
    availableCopies: 2,
    publishedYear: 1999,
    publisher: 'Addison-Wesley',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting database seed...\n');

    // Upsert required accounts (don't delete existing data)
    for (const userData of seedUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        // Update password and role to ensure correct credentials
        const hashed = await bcrypt.hash(userData.password, 12);
        await User.findOneAndUpdate(
          { email: userData.email },
          { password: hashed, role: userData.role, status: userData.status, name: userData.name }
        );
        console.log(`✅ Updated: ${userData.role} — ${userData.email}`);
      } else {
        await User.create(userData);
        console.log(`✅ Created: ${userData.role} — ${userData.email}`);
      }
    }

    // Seed books (skip if ISBN already exists)
    let booksAdded = 0;
    for (const bookData of seedBooks) {
      const existing = await Book.findOne({ isbn: bookData.isbn });
      if (!existing) {
        await Book.create(bookData);
        booksAdded++;
      }
    }
    console.log(`\n📚 Books seeded: ${booksAdded} new books added.`);

    console.log('\n🎉 Seed completed successfully!\n');
    console.log('Pre-seeded accounts:');
    console.log('  Admin     → admin@library.com     / Admin@123');
    console.log('  Librarian → librarian@library.com / Lib@1234');
    console.log('\nServer must run on port 5000.');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedDatabase();
