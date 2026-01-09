const History = require('../models/History');

// @route   GET api/history
// @desc    Get user's search history
// @access  Private
exports.getUserHistory = async (req, res, next) => {
  try {
    const history = await History.find({ user: req.user.id })
      .populate('medicine', 'name genericName')
      .sort({ timestamp: -1 })
      .limit(20);
    
    res.json(history);
  } catch (err) {
    next(err);
  }
};

// @route   DELETE api/history/:id
// @desc    Delete history item
// @access  Private
exports.deleteHistoryItem = async (req, res, next) => {
  try {
    const history = await History.findById(req.params.id);
    
    if (!history) {
      return res.status(404).json({ msg: 'History item not found' });
    }
    
    // Check user
    if (history.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    await history.remove();
    res.json({ msg: 'History item removed' });
  } catch (err) {
    next(err);
  }
};

// @route   DELETE api/history
// @desc    Clear user's search history
// @access  Private
exports.clearHistory = async (req, res, next) => {
  try {
    await History.deleteMany({ user: req.user.id });
    res.json({ msg: 'History cleared' });
  } catch (err) {
    next(err);
  }
};

// @route   GET api/history/stats
// @desc    Get user's search statistics
// @access  Private
exports.getUserStats = async (req, res, next) => {
  try {
    // Most searched medicines
    const mostSearchedMedicines = await History.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: '$medicine', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    // Most used languages
    const mostUsedLanguages = await History.aggregate([
      { $match: { user: req.user.id } },
      { $unwind: '$languages' },
      { $group: { _id: '$languages', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    // Search count by month
    const searchesByMonth = await History.aggregate([
      { $match: { user: req.user.id } },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);
    
    res.json({
      mostSearchedMedicines,
      mostUsedLanguages,
      searchesByMonth
    });
  } catch (err) {
    next(err);
  }
};