const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { borrowBook, getBorrows, returnBook, renewBorrow, getOverdueBorrows } = require('../controllers/borrowController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// GET /api/borrow/overdue — librarian, admin (must come before /:id routes)
router.get('/overdue', authenticate, authorize('librarian', 'admin'), getOverdueBorrows);

// POST /api/borrow — member
router.post(
  '/',
  authenticate,
  authorize('member'),
  [body('bookId').notEmpty().withMessage('bookId is required')],
  validate,
  borrowBook
);

// GET /api/borrow — member (own) or librarian (all)
router.get('/', authenticate, authorize('member', 'librarian', 'admin'), getBorrows);

// PATCH /api/borrow/:id/return — member, librarian
router.patch('/:id/return', authenticate, authorize('member', 'librarian'), returnBook);

// PATCH /api/borrow/:id/renew — member
router.patch('/:id/renew', authenticate, authorize('member'), renewBorrow);

module.exports = router;
