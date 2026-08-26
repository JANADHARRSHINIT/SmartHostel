const Visitor = require('../models/Visitor');

// @desc    Record visitor entry (check-in)
// @route   POST /api/visitors
// @access  Private/Admin
const recordEntry = async (req, res) => {
  try {
    const { name, phone, gender, visitingStudentName, studentIdOrRoom, relationship, purpose } = req.body;

    if (!name || !phone || !visitingStudentName || !studentIdOrRoom || !relationship || !purpose) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const visitor = await Visitor.create({
      name,
      phone,
      gender: gender || '',
      visitingStudentName,
      studentIdOrRoom,
      relationship,
      purpose,
      entryTime: new Date(),
      status: 'Inside'
    });

    res.status(201).json(visitor);
  } catch (error) {
    console.error('Visitor entry record error:', error);
    res.status(500).json({ message: 'Server error while recording visitor entry' });
  }
};

// @desc    Record visitor exit (check-out)
// @route   PUT /api/visitors/:id/exit
// @access  Private/Admin
const recordExit = async (req, res) => {
  try {
    const visitor = await Visitor.findById(req.params.id);
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor record not found' });
    }

    if (visitor.status === 'Exited') {
      return res.status(400).json({ message: 'Visitor has already exited' });
    }

    visitor.exitTime = new Date();
    visitor.status = 'Exited';

    const updatedVisitor = await visitor.save();
    res.json(updatedVisitor);
  } catch (error) {
    console.error('Visitor exit record error:', error);
    res.status(500).json({ message: 'Server error while recording visitor exit' });
  }
};

// @desc    Get visitor logs (supports search and status filters)
// @route   GET /api/visitors
// @access  Private/Admin
const getVisitors = async (req, res) => {
  try {
    const { status, search, date } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { visitingStudentName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    if (date) {
      // Find entries that started on this date
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query.entryTime = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }

    const visitors = await Visitor.find(query).sort({ entryTime: -1 });
    res.json(visitors);
  } catch (error) {
    console.error('Fetch visitors error:', error);
    res.status(500).json({ message: 'Server error while fetching visitors' });
  }
};

module.exports = {
  recordEntry,
  recordExit,
  getVisitors
};
