const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  block: {
    type: String,
    required: true,
    trim: true
  },
  floor: {
    type: Number,
    required: true
  },
  roomType: {
    type: String,
    enum: ['Single', 'Double', 'Triple'],
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  occupied: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Available', 'Partially Occupied', 'Full', 'Under Maintenance'],
    default: 'Available'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Room', RoomSchema);
