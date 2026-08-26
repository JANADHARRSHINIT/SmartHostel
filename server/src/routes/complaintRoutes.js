const express = require('express');
const router = express.Router();
const { raiseComplaint, getMyComplaints, getAllComplaints, updateComplaintStatus, addComplaintComment } = require('../controllers/complaintController');
const { protect, studentOnly, adminOnly } = require('../middleware/auth');

router.post('/', protect, studentOnly, raiseComplaint);
router.get('/my', protect, studentOnly, getMyComplaints);
router.get('/', protect, adminOnly, getAllComplaints);
router.put('/:id/status', protect, adminOnly, updateComplaintStatus);
router.put('/:id/comment', protect, addComplaintComment);

module.exports = router;
