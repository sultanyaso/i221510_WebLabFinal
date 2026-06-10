const mongoose = require('mongoose');

const borrowSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    borrowDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    returnDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['borrowed', 'returned', 'overdue'],
      default: 'borrowed',
    },
    renewCount: {
      type: Number,
      default: 0,
      max: [2, 'Maximum renewals reached'],
    },
  },
  { timestamps: true }
);

// Auto-mark as overdue if past due date
borrowSchema.virtual('isOverdue').get(function () {
  return this.status === 'borrowed' && new Date() > this.dueDate;
});

module.exports = mongoose.model('Borrow', borrowSchema);
