const express = require('express');
const {
  getPeakHours,
  getPopularItems,
  getFulfillmentTime,
  getSummary,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/peak-hours', getPeakHours);
router.get('/popular-items', getPopularItems);
router.get('/fulfillment-time', getFulfillmentTime);
router.get('/summary', getSummary);

module.exports = router;
