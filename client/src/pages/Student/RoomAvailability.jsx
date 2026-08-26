import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import Badge from '../../components/Badge';
import { Search, Filter, RefreshCw, Home, Users } from 'lucide-react';

const RoomAvailability = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters state
  const [block, setBlock] = useState('');
  const [floor, setFloor] = useState('');
  const [roomType, setRoomType] = useState('');
  const [availability, setAvailability] = useState('');

  const fetchRooms = async () => {
    setLoading(true);
    try {
      let queryParams = [];
      if (block) queryParams.push(`block=${block}`);
      if (floor) queryParams.push(`floor=${floor}`);
      if (roomType) queryParams.push(`roomType=${roomType}`);
      if (availability) queryParams.push(`availability=${availability}`);
      
      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const res = await api.get(`/rooms${queryString}`);
      setRooms(res.data);
    } catch (err) {
      console.error('Error fetching room inventories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [block, floor, roomType, availability]);

  const handleReset = () => {
    setBlock('');
    setFloor('');
    setRoomType('');
    setAvailability('');
  };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Room Availability Status" />
      
      <main className="flex-grow p-8 space-y-6 overflow-y-auto">
        {/* Filters Panel */}
        <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
            <h3 className="font-bold text-slate-200 flex items-center gap-2">
              <Filter className="w-4 h-4 text-brand-400" />
              <span>Search & Filter Rooms</span>
            </h3>
            <button 
              onClick={handleReset}
              className="text-xs text-brand-400 font-bold hover:text-brand-300 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Block Filter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Building Block</label>
              <select
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
              >
                <option value="">All Blocks</option>
                <option value="A">Block A</option>
                <option value="B">Block B</option>
                <option value="C">Block C</option>
              </select>
            </div>

            {/* Floor Filter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Floor Level</label>
              <select
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
              >
                <option value="">All Floors</option>
                <option value="1">1st Floor</option>
                <option value="2">2nd Floor</option>
                <option value="3">3rd Floor</option>
              </select>
            </div>

            {/* Sharing Type */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Sharing/Room Type</label>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
              >
                <option value="">All Types</option>
                <option value="Single">Single Sharing</option>
                <option value="Double">Double Sharing</option>
                <option value="Triple">Triple Sharing</option>
              </select>
            </div>

            {/* Availability */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Availability Status</label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
              >
                <option value="">All States</option>
                <option value="Available">Available Beds</option>
                <option value="Full">Full (No Vacancy)</option>
                <option value="Under Maintenance">Maintenance</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
          </div>
        ) : rooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => {
              const availableBeds = room.capacity - room.occupied;
              return (
                <div key={room._id} className="glass-card rounded-2xl p-6 flex flex-col justify-between hover:scale-[1.01] hover:shadow-lg transition-all duration-300">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-[10px] text-brand-400 uppercase tracking-widest font-extrabold">Block {room.block} • Floor {room.floor}</span>
                        <h4 className="text-xl font-bold text-slate-100 mt-0.5">Room {room.roomNumber}</h4>
                      </div>
                      <Badge type={room.status} />
                    </div>

                    <div className="border-t border-slate-700/50 pt-4 space-y-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">Room Type:</span>
                        <span className="text-slate-200 font-semibold">{room.roomType} Sharing</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">Occupancy Limit:</span>
                        <span className="text-slate-200 font-semibold">{room.capacity} Beds</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">Current Occupants:</span>
                        <span className="text-slate-200 font-semibold">{room.occupied} Students</span>
                      </div>
                    </div>
                  </div>

                  {/* Bed Availability Progress bar & Graphical Visualizer */}
                  <div className="mt-6 pt-4 border-t border-slate-700/50 space-y-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400 font-medium">Bed Availability Status:</span>
                      <span className={`font-bold ${availableBeds > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {availableBeds > 0 ? `${availableBeds} Bed(s) Free` : 'No Bed Free'}
                      </span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          room.status === 'Under Maintenance' 
                            ? 'bg-amber-500' 
                            : availableBeds === 0 
                              ? 'bg-rose-500' 
                              : 'bg-emerald-500'
                        }`}
                        style={{ width: `${(room.occupied / room.capacity) * 100}%` }}
                      ></div>
                    </div>

                    {/* Bed Layout Visualizer */}
                    <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3">
                      <span className="text-[9px] text-slate-450 font-bold uppercase tracking-wider block mb-2 text-center">
                        Interactive Bed Map
                      </span>
                      <div className="flex gap-2 justify-center">
                        {Array.from({ length: room.capacity }).map((_, idx) => {
                          const isOccupied = idx < room.occupied;
                          const isMaintenance = room.status === 'Under Maintenance';
                          return (
                            <div 
                              key={idx} 
                              className={`flex flex-col items-center p-2 rounded-lg border w-16 transition-all ${
                                isMaintenance 
                                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                                  : isOccupied 
                                    ? 'bg-brand-500/10 border-brand-500/20 text-brand-400' 
                                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                              }`}
                            >
                              <span className="text-[10px] font-bold mb-1">Bed {idx + 1}</span>
                              <span className="text-[9px] font-extrabold uppercase">
                                {isMaintenance ? 'Block' : isOccupied ? 'Taken' : 'Free'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-12 text-center">
            <Home className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-200">No Matching Rooms Found</h3>
            <p className="text-sm text-slate-400 mt-2">
              Try adjusting your filter settings or resetting filters to show all rooms.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default RoomAvailability;
