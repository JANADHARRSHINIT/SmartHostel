import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import Badge from '../../components/Badge';
import { BedDouble, Plus, Edit2, Trash2, X, RefreshCw } from 'lucide-react';

const AdminRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  // Form Fields
  const [roomNumber, setRoomNumber] = useState('');
  const [block, setBlock] = useState('');
  const [floor, setFloor] = useState('');
  const [roomType, setRoomType] = useState('Single');
  const [capacity, setCapacity] = useState('1');
  const [occupied, setOccupied] = useState('0');
  const [status, setStatus] = useState('Available');

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await api.get('/rooms');
      setRooms(res.data);
    } catch (err) {
      console.error('Error fetching rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const openAddModal = () => {
    setEditingRoom(null);
    setRoomNumber('');
    setBlock('');
    setFloor('');
    setRoomType('Single');
    setCapacity('1');
    setOccupied('0');
    setStatus('Available');
    setFormError('');
    setFormSuccess('');
    setShowModal(true);
  };

  const openEditModal = (room) => {
    setEditingRoom(room);
    setRoomNumber(room.roomNumber);
    setBlock(room.block);
    setFloor(room.floor.toString());
    setRoomType(room.roomType);
    setCapacity(room.capacity.toString());
    setOccupied(room.occupied.toString());
    setStatus(room.status);
    setFormError('');
    setFormSuccess('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!roomNumber || !block || !floor || !roomType || !capacity) {
      setFormError('Please fill in all core fields.');
      return;
    }

    if (Number(occupied) > Number(capacity)) {
      setFormError('Current occupancy cannot exceed total room capacity.');
      return;
    }

    const payload = {
      roomNumber,
      block,
      floor: Number(floor),
      roomType,
      capacity: Number(capacity),
      occupied: Number(occupied),
      status
    };

    try {
      if (editingRoom) {
        await api.put(`/rooms/${editingRoom._id}`, payload);
        setFormSuccess('Room updated successfully!');
      } else {
        await api.post('/rooms', payload);
        setFormSuccess('Room added successfully!');
      }
      setTimeout(() => {
        setShowModal(false);
        fetchRooms();
      }, 1000);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save room inventory.');
    }
  };

  const handleDelete = async (roomId) => {
    if (!window.confirm('Are you sure you want to delete this room inventory? All occupancy mapping will be reset.')) {
      return;
    }
    try {
      await api.delete(`/rooms/${roomId}`);
      fetchRooms();
    } catch (err) {
      alert('Failed to delete room.');
    }
  };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Room Inventory & Slots" />
      
      <main className="flex-grow p-8 overflow-y-auto">
        {/* Actions bar */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-slate-100 font-bold text-lg flex items-center gap-2">
            <BedDouble className="text-brand-400 w-5 h-5" />
            <span>Hostel Rooms Directory ({rooms.length})</span>
          </h3>
          
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 font-bold text-xs rounded-xl text-white transition-colors shadow-lg shadow-brand-500/10"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Room</span>
          </button>
        </div>

        {/* Rooms Listing Table */}
        <div className="glass-card rounded-2xl p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
            </div>
          ) : rooms.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="pb-3 pl-4">Room No</th>
                    <th className="pb-3">Block</th>
                    <th className="pb-3">Floor</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Capacity</th>
                    <th className="pb-3">Occupied</th>
                    <th className="pb-3">Available Beds</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-xs">
                  {rooms.map((room) => {
                    const freeBeds = room.capacity - room.occupied;
                    return (
                      <tr key={room._id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="py-4 pl-4 font-bold text-slate-200">{room.roomNumber}</td>
                        <td className="py-4 text-slate-300 font-medium">Block {room.block}</td>
                        <td className="py-4 text-slate-400 font-medium">Floor {room.floor}</td>
                        <td className="py-4 text-slate-400 font-semibold">{room.roomType} Sharing</td>
                        <td className="py-4 text-slate-400 font-medium">{room.capacity} Bed(s)</td>
                        <td className="py-4 text-slate-400 font-medium">{room.occupied} Student(s)</td>
                        <td className="py-4">
                          <div>
                            <span className={freeBeds > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500 font-bold'}>
                              {freeBeds} Bed(s) Free
                            </span>
                            <div className="flex gap-1 mt-1.5">
                              {Array.from({ length: room.capacity }).map((_, idx) => {
                                const isOccupied = idx < room.occupied;
                                const isMaintenance = room.status === 'Under Maintenance';
                                return (
                                  <span 
                                    key={idx} 
                                    className={`w-2.5 h-2.5 rounded-full inline-block border border-slate-900/10 ${
                                      isMaintenance 
                                        ? 'bg-amber-500' 
                                        : isOccupied 
                                          ? 'bg-brand-500' 
                                          : 'bg-emerald-500'
                                    }`}
                                    title={isMaintenance ? 'Maintenance' : isOccupied ? 'Occupied' : 'Available'}
                                  ></span>
                                );
                              })}
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <Badge type={room.status} />
                        </td>
                        <td className="py-4 pr-4 text-right">
                          <div className="flex justify-end gap-3">
                            <button
                              onClick={() => openEditModal(room)}
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-brand-400 border border-slate-750 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(room._id)}
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-rose-400 border border-slate-750 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <BedDouble className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm">No rooms seeded. Click the "Add New Room" button to add inventory.</p>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-card rounded-2xl w-full max-w-lg shadow-2xl relative">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-6 border-b border-slate-800">
                <h4 className="font-bold text-slate-100 flex items-center gap-2">
                  <BedDouble className="w-5 h-5 text-brand-400" />
                  <span>{editingRoom ? 'Modify Room Slot' : 'Add Room Slot'}</span>
                </h4>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {formSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                    {formSuccess}
                  </div>
                )}
                {formError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {/* Room Number */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Room Number *</label>
                    <input
                      type="text"
                      placeholder="A-101"
                      value={roomNumber}
                      onChange={(e) => setRoomNumber(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                      required
                    />
                  </div>

                  {/* Block */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Building Block *</label>
                    <input
                      type="text"
                      placeholder="e.g. A"
                      value={block}
                      onChange={(e) => setBlock(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                      required
                    />
                  </div>

                  {/* Floor */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Floor Level *</label>
                    <input
                      type="number"
                      placeholder="e.g. 1"
                      value={floor}
                      onChange={(e) => setFloor(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                      required
                    />
                  </div>

                  {/* Room Type */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Room Sharing Type</label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                    >
                      <option value="Single">Single Sharing</option>
                      <option value="Double">Double Sharing</option>
                      <option value="Triple">Triple Sharing</option>
                    </select>
                  </div>

                  {/* Total Capacity */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Bed Capacity *</label>
                    <input
                      type="number"
                      min="1"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                      required
                    />
                  </div>

                  {/* Occupied */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Occupants</label>
                    <input
                      type="number"
                      min="0"
                      value={occupied}
                      onChange={(e) => setOccupied(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                    />
                  </div>

                  {/* Status */}
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Room Health/Maintenance Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                    >
                      <option value="Available">Available (Calculate from Occupancy)</option>
                      <option value="Under Maintenance">🛠️ Under Maintenance</option>
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1">If 'Available' is chosen, status automatically updates to Partially Occupied or Full based on current occupants.</p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 font-bold text-xs rounded-xl text-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-500 hover:bg-brand-600 font-bold text-xs rounded-xl text-white transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminRooms;
