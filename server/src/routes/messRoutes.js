const express = require('express');
const router = express.Router();
const { submitFeedback, getMyFeedback, getAllFeedback, getFeedbackAnalytics } = require('../controllers/messController');
const { protect, studentOnly, adminOnly } = require('../middleware/auth');

router.post('/feedback', protect, studentOnly, submitFeedback);
router.get('/my', protect, studentOnly, getMyFeedback);
router.get('/feedback', protect, adminOnly, getAllFeedback);
router.get('/analytics', protect, adminOnly, getFeedbackAnalytics);

module.exports = router;
