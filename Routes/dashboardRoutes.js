// Routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const { getDashboardSummary } = require('../Controllers/dashboardController');
const { protect } = require('../Middleware/authMiddleware');

// All dashboard routes require authentication
router.use(protect);

// Get dashboard summary
router.get('/summary', getDashboardSummary);

module.exports = router;