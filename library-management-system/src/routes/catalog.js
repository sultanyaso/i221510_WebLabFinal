const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAllBooks, addBook, updateBook, deleteBook } = require('../controllers/catalogController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// GET /api/books — all authenticated users
router.get('/', authenticate, getAllBooks);

// POST /api/catalog — librarian, admin
router.post(
  '/',
  authenticate,
  authorize('librarian', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('author').trim().notEmpty().withMessage('Author is required'),
    body('isbn').trim().notEmpty().withMessage('ISBN is required'),
    body('totalCopies').optional().isInt({ min: 1 }).withMessage('Total copies must be a positive integer'),
  ],
  validate,
  addBook
);

// PATCH /api/catalog/:id — librarian, admin
router.patch(
  '/:id',
  authenticate,
  authorize('librarian', 'admin'),
  [
    body('totalCopies').optional().isInt({ min: 1 }).withMessage('Total copies must be a positive integer'),
    body('availableCopies').optional().isInt({ min: 0 }).withMessage('Available copies cannot be negative'),
  ],
  validate,
  updateBook
);

// DELETE /api/catalog/:id — admin only
router.delete('/:id', authenticate, authorize('admin'), deleteBook);

module.exports = router;
