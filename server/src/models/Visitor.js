const mongoose = require('mongoose');

const VisitorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  gender: {
    type: String,
    default: ''
  },
  visitingStudentName: {
    type: String,
    required: true,
    trim: true
  },
  studentIdOrRoom: {
    type: String,
    required: true,
    trim: true
  },
  relationship: {
    type: String,
    enum: ['Parent', 'Sibling', 'Friend', 'Relative', 'Other'],
    required: true
  },
  purpose: {
    type: String,
    required: true,
    trim: true
  },
  entryTime: {
    type: Date,
    default: Date.now
  },
  exitTime: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Inside', 'Exited'],
    default: 'Inside'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Visitor', VisitorSchema);
