const Room = require('../models/Room');

// Auto-calculate room status based on occupancy and capacity
const determineStatus = (occupied, capacity, currentStatus) => {
  if (currentStatus === 'Under Maintenance') {
    return 'Under Maintenance';
  }
  if (occupied === 0) {
    return 'Available';
  }
  if (occupied >= capacity) {
    return 'Full';
  }
  return 'Partially Occupied';
};

// @desc    Get all rooms (supports query filters)
// @route   GET /api/rooms
// @access  Private
const getRooms = async (req, res) => {
  try {
    const { block, floor, roomType, availability } = req.query;
    let query = {};

    if (block) query.block = block;
    if (floor) query.floor = Number(floor);
    if (roomType) query.roomType = roomType;

    if (availability) {
      if (availability === 'Available') {
        query.status = { $in: ['Available', 'Partially Occupied'] };
      } else if (availability === 'Full') {
        query.status = 'Full';
      } else if (availability === 'Under Maintenance') {
        query.status = 'Under Maintenance';
      }
    }

    const rooms = await Room.find(query).sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (error) {
    console.error('Fetch rooms error:', error);
    res.status(500).json({ message: 'Server error while fetching rooms' });
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Private
const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json(room);
  } catch (error) {
    console.error('Fetch room error:', error);
    res.status(500).json({ message: 'Server error while fetching room' });
  }
};

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private/Admin
const createRoom = async (req, res) => {
  try {
    const { roomNumber, block, floor, roomType, capacity, occupied, status } = req.body;

    if (!roomNumber || !block || !floor || !roomType || !capacity) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if room number already exists
    const roomExists = await Room.findOne({ roomNumber });
    if (roomExists) {
      return res.status(400).json({ message: 'Room number already exists' });
    }

    const occ = Number(occupied) || 0;
    const cap = Number(capacity);
    const initialStatus = status || determineStatus(occ, cap, status);

    const room = await Room.create({
      roomNumber,
      block,
      floor: Number(floor),
      roomType,
      capacity: cap,
      occupied: occ,
      status: initialStatus
    });

    res.status(201).json(room);
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ message: 'Server error while creating room' });
  }
};

// @desc    Update a room
// @route   PUT /api/rooms/:id
// @access  Private/Admin
const updateRoom = async (req, res) => {
  try {
    const { roomNumber, block, floor, roomType, capacity, occupied, status } = req.body;
    
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if room number changed and is already taken
    if (roomNumber && roomNumber !== room.roomNumber) {
      const roomExists = await Room.findOne({ roomNumber });
      if (roomExists) {
        return res.status(400).json({ message: 'Room number already exists' });
      }
      room.roomNumber = roomNumber;
    }

    if (block) room.block = block;
    if (floor !== undefined) room.floor = Number(floor);
    if (roomType) room.roomType = roomType;
    if (capacity !== undefined) room.capacity = Number(capacity);
    if (occupied !== undefined) room.occupied = Number(occupied);

    // If occupied > capacity, throw error
    if (room.occupied > room.capacity) {
      return res.status(400).json({ message: 'Occupancy cannot exceed room capacity' });
    }

    // Auto calculate status unless admin sets to Maintenance
    const targetStatus = status || room.status;
    room.status = determineStatus(room.occupied, room.capacity, targetStatus);

    const updatedRoom = await room.save();
    res.json(updatedRoom);
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({ message: 'Server error while updating room' });
  }
};

// @desc    Delete a room
// @route   DELETE /api/rooms/:id
// @access  Private/Admin
const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room removed successfully' });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ message: 'Server error while deleting room' });
  }
};

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom
};
