const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAllMembers, updateMemberStatus } = require('../controllers/memberController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// GET /api/members — librarian, admin
router.get('/', authenticate, authorize('librarian', 'admin'), getAllMembers);

// PATCH /api/members/:id/status — admin only
router.patch(
  '/:id/status',
  authenticate,
  authorize('admin'),
  [body('status').isIn(['active', 'suspended']).withMessage('Status must be "active" or "suspended"')],
  validate,
  updateMemberStatus
);

module.exports = router;
