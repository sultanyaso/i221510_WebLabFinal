const Book = require('../models/Book');

// GET /api/books — all roles
const getAllBooks = async (req, res, next) => {
  try {
    const { search, genre, author } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
      ];
    }
    if (genre) filter.genre = { $regex: genre, $options: 'i' };
    if (author) filter.author = { $regex: author, $options: 'i' };

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: books.length, books });
  } catch (error) {
    next(error);
  }
};

// POST /api/catalog — librarian, admin
const addBook = async (req, res, next) => {
  try {
    const { title, author, isbn, genre, description, totalCopies, publishedYear, publisher } = req.body;

    const book = await Book.create({
      title,
      author,
      isbn,
      genre,
      description,
      totalCopies: totalCopies || 1,
      availableCopies: totalCopies || 1,
      publishedYear,
      publisher,
    });

    res.status(201).json({ success: true, message: 'Book added to catalog.', book });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/catalog/:id — librarian, admin
const updateBook = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowedFields = ['title', 'author', 'genre', 'description', 'totalCopies', 'availableCopies', 'publishedYear', 'publisher'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const book = await Book.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });

    res.status(200).json({ success: true, message: 'Book updated.', book });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/catalog/:id — admin only
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });

    res.status(200).json({ success: true, message: 'Book deleted from catalog.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllBooks, addBook, updateBook, deleteBook };
