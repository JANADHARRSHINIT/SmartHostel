const User = require('../models/User');
const Room = require('../models/Room');
const Complaint = require('../models/Complaint');
const MessFeedback = require('../models/MessFeedback');
const Visitor = require('../models/Visitor');

// @desc    Get dashboard analytics (admin only)
// @route   GET /api/analytics
// @access  Private/Admin
const getDashboardAnalytics = async (req, res) => {
  try {
    // 1. Students Count
    const totalStudents = await User.countDocuments({ role: 'student' });

    // 2. Rooms Counts & Status
    const totalRooms = await Room.countDocuments({});
    const availableRooms = await Room.countDocuments({ status: 'Available' });
    const partiallyOccupiedRooms = await Room.countDocuments({ status: 'Partially Occupied' });
    const fullRooms = await Room.countDocuments({ status: 'Full' });
    const maintenanceRooms = await Room.countDocuments({ status: 'Under Maintenance' });

    // Calculate overall occupied count (any room that has occupants)
    const totalOccupiedBedsStats = await Room.aggregate([
      { $group: { _id: null, totalOccupied: { $sum: '$occupied' }, totalCapacity: { $sum: '$capacity' } } }
    ]);
    const occupiedBeds = totalOccupiedBedsStats.length > 0 ? totalOccupiedBedsStats[0].totalOccupied : 0;
    const capacityBeds = totalOccupiedBedsStats.length > 0 ? totalOccupiedBedsStats[0].totalCapacity : 0;
    const bedOccupancyPercentage = capacityBeds > 0 ? Math.round((occupiedBeds / capacityBeds) * 100) : 0;

    // 3. Complaints Stats
    const totalComplaints = await Complaint.countDocuments({});
    const highPriorityComplaints = await Complaint.countDocuments({ priority: 'High' });
    const mediumPriorityComplaints = await Complaint.countDocuments({ priority: 'Medium' });
    const lowPriorityComplaints = await Complaint.countDocuments({ priority: 'Low' });

    const submittedComplaints = await Complaint.countDocuments({ status: 'Submitted' });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'In Progress' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    const closedComplaints = await Complaint.countDocuments({ status: 'Closed' });
    const pendingComplaints = submittedComplaints + inProgressComplaints;

    // 4. Mess Feedback Summary
    const totalFeedback = await MessFeedback.countDocuments({});
    const avgStats = await MessFeedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);
    const overallAvgRating = avgStats.length > 0 ? Number(avgStats[0].avgRating.toFixed(2)) : 0;

    // Average per meal type
    const mealStats = await MessFeedback.aggregate([
      { $group: { _id: '$mealType', avgRating: { $avg: '$rating' } } }
    ]);
    const mealRatingMap = { Breakfast: 0, Lunch: 0, Dinner: 0 };
    mealStats.forEach(stat => {
      mealRatingMap[stat._id] = Number(stat.avgRating.toFixed(2));
    });

    // 5. Visitor Stats
    const visitorsInside = await Visitor.countDocuments({ status: 'Inside' });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const totalVisitorsToday = await Visitor.countDocuments({
      entryTime: { $gte: startOfToday }
    });

    // Chart 5: Visitor Trends (Last 7 Days)
    const visitorTrends = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = new Date(d);
      start.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);

      const count = await Visitor.countDocuments({
        entryTime: { $gte: start, $lte: end }
      });

      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      visitorTrends.push({ day: dayName, count });
    }

    res.json({
      cards: {
        students: {
          total: totalStudents
        },
        rooms: {
          total: totalRooms,
          available: availableRooms,
          occupied: fullRooms + partiallyOccupiedRooms,
          occupiedBeds,
          capacityBeds,
          occupancyPercentage: bedOccupancyPercentage
        },
        complaints: {
          total: totalComplaints,
          high: highPriorityComplaints,
          pending: pendingComplaints,
          resolved: resolvedComplaints + closedComplaints
        },
        mess: {
          totalFeedback,
          averageRating: overallAvgRating
        },
        visitors: {
          currentlyInside: visitorsInside,
          totalToday: totalVisitorsToday
        }
      },
      charts: {
        roomOccupancy: [
          { name: 'Available', value: availableRooms },
          { name: 'Partially Occupied', value: partiallyOccupiedRooms },
          { name: 'Full', value: fullRooms },
          { name: 'Maintenance', value: maintenanceRooms }
        ],
        complaintStatus: [
          { name: 'Submitted', value: submittedComplaints },
          { name: 'In Progress', value: inProgressComplaints },
          { name: 'Resolved', value: resolvedComplaints },
          { name: 'Closed', value: closedComplaints }
        ],
        complaintPriority: [
          { name: 'High', value: highPriorityComplaints },
          { name: 'Medium', value: mediumPriorityComplaints },
          { name: 'Low', value: lowPriorityComplaints }
        ],
        messRating: [
          { name: 'Breakfast', rating: mealRatingMap.Breakfast },
          { name: 'Lunch', rating: mealRatingMap.Lunch },
          { name: 'Dinner', rating: mealRatingMap.Dinner }
        ],
        visitorAnalytics: {
          currentlyInside: visitorsInside,
          trends: visitorTrends
        }
      }
    });
  } catch (error) {
    console.error('Analytics aggregation error:', error);
    res.status(500).json({ message: 'Server error while aggregating analytics data' });
  }
};

module.exports = {
  getDashboardAnalytics
};
