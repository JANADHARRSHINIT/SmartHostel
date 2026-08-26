const express = require('express');
const router = express.Router();
const { registerStudent, loginUser, getUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', registerStudent);
router.post('/login', loginUser);
router.get('/me', protect, getUserProfile);

module.exports = router;
