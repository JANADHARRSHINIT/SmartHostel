const MessFeedback = require('../models/MessFeedback');

// @desc    Submit mess feedback
// @route   POST /api/mess/feedback
// @access  Private/Student
const submitFeedback = async (req, res) => {
  try {
    const { mealType, menuItem, rating, comment } = req.body;

    if (!mealType || !rating) {
      return res.status(400).json({ message: 'Please select a meal type and rating' });
    }

    const feedback = await MessFeedback.create({
      mealType,
      menuItem: menuItem || '',
      rating: Number(rating),
      comment: comment || '',
      student: req.user._id
    });

    res.status(201).json(feedback);
  } catch (error) {
    console.error('Submit mess feedback error:', error);
    res.status(500).json({ message: 'Server error while submitting feedback' });
  }
};

// @desc    Get logged in student's feedback history
// @route   GET /api/mess/my
// @access  Private/Student
const getMyFeedback = async (req, res) => {
  try {
    const feedbacks = await MessFeedback.find({ student: req.user._id }).sort({ date: -1 });
    res.json(feedbacks);
  } catch (error) {
    console.error('Fetch student feedback error:', error);
    res.status(500).json({ message: 'Server error while fetching feedback history' });
  }
};

// @desc    Get all mess feedback (admin only)
// @route   GET /api/mess/feedback
// @access  Private/Admin
const getAllFeedback = async (req, res) => {
  try {
    const { mealType, rating } = req.query;
    let query = {};

    if (mealType) query.mealType = mealType;
    if (rating) query.rating = Number(rating);

    const feedbacks = await MessFeedback.find(query)
      .populate('student', 'name email studentId')
      .sort({ date: -1 });

    res.json(feedbacks);
  } catch (error) {
    console.error('Fetch all feedback error:', error);
    res.status(500).json({ message: 'Server error while fetching feedbacks' });
  }
};

// @desc    Get feedback analytics summary (admin only)
// @route   GET /api/mess/analytics
// @access  Private/Admin
const getFeedbackAnalytics = async (req, res) => {
  try {
    const totalCount = await MessFeedback.countDocuments({});
    
    // Simple average rating
    const avgStats = await MessFeedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);
    const overallAvg = avgStats.length > 0 ? Number(avgStats[0].avgRating.toFixed(2)) : 0;

    // Counts for positive (>= 4) and negative (<= 2)
    const positiveCount = await MessFeedback.countDocuments({ rating: { $gte: 4 } });
    const negativeCount = await MessFeedback.countDocuments({ rating: { $lte: 2 } });

    // Average rating grouped by meal type
    const mealStats = await MessFeedback.aggregate([
      {
        $group: {
          _id: '$mealType',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Map meal stats to ensure all meal types are represented
    const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];
    const mealsData = mealTypes.map((meal) => {
      const match = mealStats.find((item) => item._id === meal);
      return {
        meal,
        avgRating: match ? Number(match.avgRating.toFixed(2)) : 0,
        count: match ? match.count : 0
      };
    });

    res.json({
      summary: {
        totalFeedback: totalCount,
        averageRating: overallAvg,
        positiveFeedback: positiveCount,
        negativeFeedback: negativeCount
      },
      meals: mealsData
    });
  } catch (error) {
    console.error('Fetch feedback analytics error:', error);
    res.status(500).json({ message: 'Server error while compiling feedback analytics' });
  }
};

module.exports = {
  submitFeedback,
  getMyFeedback,
  getAllFeedback,
  getFeedbackAnalytics
};
