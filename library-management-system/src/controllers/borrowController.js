const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

const DEFAULT_BORROW_DAYS = 14;
const RENEW_DAYS = 7;
const MAX_RENEWALS = 2;

// POST /api/borrow — member
const borrowBook = async (req, res, next) => {
  try {
    const { bookId } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    if (book.availableCopies < 1) {
      return res.status(400).json({ success: false, message: 'No copies available for borrowing.' });
    }

    // Check if user already has an active borrow of this book
    const existing = await Borrow.findOne({ user: req.user._id, book: bookId, status: 'borrowed' });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have this book borrowed.' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + DEFAULT_BORROW_DAYS);

    const borrow = await Borrow.create({
      user: req.user._id,
      book: bookId,
      dueDate,
    });

    book.availableCopies -= 1;
    await book.save();

    await borrow.populate('book', 'title author isbn');

    res.status(201).json({ success: true, message: 'Book borrowed successfully.', borrow });
  } catch (error) {
    next(error);
  }
};

// GET /api/borrow — member sees own; librarian sees all
const getBorrows = async (req, res, next) => {
  try {
    // Sync overdue status
    await Borrow.updateMany(
      { status: 'borrowed', dueDate: { $lt: new Date() } },
      { $set: { status: 'overdue' } }
    );

    const filter = req.user.role === 'member' ? { user: req.user._id } : {};
    const borrows = await Borrow.find(filter)
      .populate('user', 'name email')
      .populate('book', 'title author isbn')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: borrows.length, borrows });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/borrow/:id/return — member
const returnBook = async (req, res, next) => {
  try {
    const borrow = await Borrow.findById(req.params.id).populate('book');
    if (!borrow) return res.status(404).json({ success: false, message: 'Borrow record not found.' });

    // Member can only return their own borrow; librarian can return any
    if (req.user.role === 'member' && borrow.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (borrow.status === 'returned') {
      return res.status(400).json({ success: false, message: 'Book already returned.' });
    }

    borrow.returnDate = new Date();
    borrow.status = 'returned';
    await borrow.save();

    await Book.findByIdAndUpdate(borrow.book._id, { $inc: { availableCopies: 1 } });

    res.status(200).json({ success: true, message: 'Book returned successfully.', borrow });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/borrow/:id/renew — member
const renewBorrow = async (req, res, next) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ success: false, message: 'Borrow record not found.' });

    if (req.user.role === 'member' && borrow.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (borrow.status === 'returned') {
      return res.status(400).json({ success: false, message: 'Cannot renew a returned book.' });
    }

    if (borrow.renewCount >= MAX_RENEWALS) {
      return res.status(400).json({ success: false, message: 'Maximum renewals (2) reached.' });
    }

    borrow.dueDate = new Date(borrow.dueDate.getTime() + RENEW_DAYS * 24 * 60 * 60 * 1000);
    borrow.renewCount += 1;
    borrow.status = 'borrowed';
    await borrow.save();

    res.status(200).json({
      success: true,
      message: `Book renewed. New due date: ${borrow.dueDate.toDateString()}`,
      borrow,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/borrow/overdue — librarian, admin
const getOverdueBorrows = async (req, res, next) => {
  try {
    // Sync overdue status
    await Borrow.updateMany(
      { status: 'borrowed', dueDate: { $lt: new Date() } },
      { $set: { status: 'overdue' } }
    );

    const borrows = await Borrow.find({ status: 'overdue' })
      .populate('user', 'name email phone')
      .populate('book', 'title author isbn')
      .sort({ dueDate: 1 });

    res.status(200).json({ success: true, count: borrows.length, borrows });
  } catch (error) {
    next(error);
  }
};

module.exports = { borrowBook, getBorrows, returnBook, renewBorrow, getOverdueBorrows };
