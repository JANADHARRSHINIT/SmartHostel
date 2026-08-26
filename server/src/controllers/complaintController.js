const Complaint = require('../models/Complaint');

// @desc    Raise a new complaint
// @route   POST /api/complaints
// @access  Private/Student
const raiseComplaint = async (req, res) => {
  try {
    const { title, category, description, location, priority } = req.body;

    if (!title || !category || !description || !location) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const complaint = await Complaint.create({
      title,
      category,
      description,
      location,
      priority: priority || 'Low',
      status: 'Submitted',
      student: req.user._id,
      history: [
        {
          status: 'Submitted',
          updatedBy: req.user._id,
          comment: 'Complaint registered successfully.'
        }
      ]
    });

    res.status(201).json(complaint);
  } catch (error) {
    console.error('Raise complaint error:', error);
    res.status(500).json({ message: 'Server error while raising complaint' });
  }
};

// @desc    Get logged in student's complaints
// @route   GET /api/complaints/my
// @access  Private/Student
const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    console.error('Fetch student complaints error:', error);
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
};

// @desc    Get all complaints (for admin)
// @route   GET /api/complaints
// @access  Private/Admin
const getAllComplaints = async (req, res) => {
  try {
    const { status, priority, category } = req.query;
    let query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    const complaints = await Complaint.find(query)
      .populate('student', 'name email phone studentId hostelName')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    console.error('Fetch all complaints error:', error);
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private/Admin
const updateComplaintStatus = async (req, res) => {
  try {
    const { status, comment } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Please specify status' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.status = status;
    complaint.history.push({
      status,
      updatedBy: req.user._id,
      comment: comment || `Status updated to ${status}`
    });

    const updatedComplaint = await complaint.save();
    res.json(updatedComplaint);
  } catch (error) {
    console.error('Update complaint status error:', error);
    res.status(500).json({ message: 'Server error while updating complaint status' });
  }
};

// @desc    Add a comment to ticket timeline
// @route   PUT /api/complaints/:id/comment
// @access  Private
const addComplaintComment = async (req, res) => {
  try {
    const { comment } = req.body;

    if (!comment) {
      return res.status(400).json({ message: 'Please specify comment content' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Append to timeline maintaining same status
    complaint.history.push({
      status: complaint.status,
      updatedBy: req.user._id,
      comment: comment
    });

    const updatedComplaint = await complaint.save();
    
    // Populate student field if admin is checking
    const populated = await Complaint.findById(updatedComplaint._id)
      .populate('student', 'name email phone studentId hostelName');

    res.json(populated);
  } catch (error) {
    console.error('Add complaint comment error:', error);
    res.status(500).json({ message: 'Server error while adding comment' });
  }
};

module.exports = {
  raiseComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
  addComplaintComment
};
