const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');
const auth = require('../middleware/auth');

// @route   GET api/history
// @desc    Get user's search history
// @access  Private
router.get('/', auth, historyController.getUserHistory);

// @route   DELETE api/history/:id
// @desc    Delete history item
// @access  Private
router.delete('/:id', auth, historyController.deleteHistoryItem);

// @route   DELETE api/history
// @desc    Clear user's search history
// @access  Private
router.delete('/', auth, historyController.clearHistory);

// @route   GET api/history/stats
// @desc    Get user's search statistics
// @access  Private
router.get('/stats', auth, historyController.getUserStats);

module.exports = router;