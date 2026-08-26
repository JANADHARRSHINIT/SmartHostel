const express = require('express');
const router = express.Router();
const { recordEntry, recordExit, getVisitors } = require('../controllers/visitorController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, adminOnly, recordEntry);
router.put('/:id/exit', protect, adminOnly, recordExit);
router.get('/', protect, adminOnly, getVisitors);

module.exports = router;
