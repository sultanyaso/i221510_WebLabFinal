const express = require('express');
const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/catalog'));   // GET /api/books
app.use('/api/catalog', require('./routes/catalog')); // POST/PATCH/DELETE /api/catalog
app.use('/api/borrow', require('./routes/borrow'));
app.use('/api/members', require('./routes/members'));

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Library Management System API is running.' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Global error handler
app.use(require('./middleware/errorHandler'));

module.exports = app;
