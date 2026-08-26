import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import StatCard from '../../components/StatCard';
import Badge from '../../components/Badge';
import { 
  Bed, 
  AlertTriangle, 
  Utensils, 
  Users, 
  Home, 
  MapPin, 
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [room, setRoom] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch complaints
        const compRes = await api.get('/complaints/my');
        setComplaints(compRes.data);

        // Fetch feedback
        const feedRes = await api.get('/mess/my');
        setFeedbacks(feedRes.data);

        // Fetch rooms to find their room mapping
        const roomRes = await api.get('/rooms');
        // Let's map STU001 -> A-101, STU002 -> A-102, others can see none initially or a mock
        let assignedRoomNumber = '';
        if (user?.studentId === 'STU001') assignedRoomNumber = 'A-101';
        else if (user?.studentId === 'STU002') assignedRoomNumber = 'A-102';

        if (assignedRoomNumber) {
          const match = roomRes.data.find(r => r.roomNumber === assignedRoomNumber);
          setRoom(match || null);
        }

        // Fetch visitor logs matching this student's name
        const visRes = await api.get(`/visitors?search=${encodeURIComponent(user?.name || '')}`);
        setVisitors(visRes.data);
      } catch (err) {
        console.error('Error fetching dashboard details:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const pendingComplaintsCount = complaints.filter(c => ['Submitted', 'In Progress'].includes(c.status)).length;
  const resolvedComplaintsCount = complaints.filter(c => ['Resolved', 'Closed'].includes(c.status)).length;

  if (loading) {
    return (
      <div className="flex-1 bg-darkBg flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title={`Welcome back, ${user?.name || 'Student'}`} />
      
      <main className="flex-grow p-8 space-y-8 overflow-y-auto">
        {/* Upper Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard 
            title="My Room Status" 
            value={room ? room.roomNumber : 'Not Assigned'} 
            icon={Home}
            subtitle={room ? `${room.block} Block • Floor ${room.floor}` : 'Contact Warden'}
            color="blue"
          />
          <StatCard 
            title="Pending Complaints" 
            value={pendingComplaintsCount} 
            icon={AlertTriangle} 
            subtitle="Under active maintenance review"
            color="red"
          />
          <StatCard 
            title="Resolved Issues" 
            value={resolvedComplaintsCount} 
            icon={ClipboardList} 
            subtitle="Completed and closed tickets"
            color="green"
          />
          <StatCard 
            title="Mess Reviews Given" 
            value={feedbacks.length} 
            icon={Utensils} 
            subtitle="Ratings shared per meals"
            color="purple"
          />
        </div>

        {/* Core Layout Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1 & 2: Room Detail & Recent Complaints */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* My Room Allocation Details Card */}
            {room ? (
              <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full blur-2xl pointer-events-none"></div>
                <div className="flex items-center justify-between border-b border-slate-700/50 pb-4 mb-4">
                  <h3 className="font-bold text-slate-100 flex items-center gap-2">
                    <Bed className="text-brand-400 w-5 h-5" />
                    <span>My Room Allotment Detail</span>
                  </h3>
                  <Badge type={room.status} />
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Room No</span>
                    <span className="text-lg font-bold text-slate-200">{room.roomNumber}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Building Block</span>
                    <span className="text-lg font-bold text-slate-200">Block {room.block}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Sharing Type</span>
                    <span className="text-lg font-bold text-slate-200">{room.roomType} Sharing</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">Available Beds</span>
                    <span className="text-lg font-bold text-slate-200">
                      {room.capacity - room.occupied} / {room.capacity}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900/60 rounded-xl p-4 mt-6 border border-slate-800 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2 text-slate-400">
                    <MapPin className="w-4 h-4 text-brand-400" />
                    <span>Hostel: <span className="font-semibold text-slate-300">{user?.hostelName || 'Main Campus PG'}</span></span>
                  </div>
                  <Link to="/student/rooms" className="text-brand-400 font-bold hover:text-brand-300 flex items-center gap-1">
                    <span>Change Room Request</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-8 text-center">
                <Home className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-200">No Room Allocated Yet</h3>
                <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
                  You have not been assigned a specific room record yet. Please browse the availability list and file a request at the admin desk.
                </p>
                <Link 
                  to="/student/rooms" 
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 font-bold text-sm rounded-xl text-white transition-colors"
                >
                  <span>Check Room Availability</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            {/* Recent Complaints Log Card */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-4 mb-4">
                <h3 className="font-bold text-slate-100 flex items-center gap-2">
                  <AlertTriangle className="text-brand-400 w-5 h-5" />
                  <span>My Active Complaints ({complaints.length})</span>
                </h3>
                <Link to="/student/complaints" className="text-xs text-brand-400 font-bold hover:text-brand-300 flex items-center gap-1">
                  <span>Raise/Track All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {complaints.length > 0 ? (
                <div className="space-y-4">
                  {complaints.slice(0, 3).map((comp) => (
                    <div key={comp._id} className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl flex items-center justify-between hover:border-slate-700 transition-colors duration-200">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-slate-200">{comp.title}</h4>
                          <Badge type={comp.priority} />
                        </div>
                        <p className="text-xs text-slate-400 mt-1 truncate max-w-lg">{comp.description}</p>
                        <span className="text-[10px] text-slate-500 block mt-2">Submitted on {new Date(comp.createdAt).toLocaleDateString()} • Loc: {comp.location}</span>
                      </div>
                      <Badge type={comp.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-400">You haven't filed any maintenance complaints yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Column 3: Mess Rating Summary & Visitors */}
          <div className="space-y-8">
            {/* Mess Feedback Quick Log Card */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-4 mb-4">
                <h3 className="font-bold text-slate-100 flex items-center gap-2">
                  <Utensils className="text-brand-400 w-5 h-5" />
                  <span>Mess Ratings History</span>
                </h3>
                <Link to="/student/mess" className="text-xs text-brand-400 font-bold hover:text-brand-300 flex items-center gap-1">
                  <span>Give Feedback</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {feedbacks.length > 0 ? (
                <div className="space-y-4">
                  {feedbacks.slice(0, 3).map((feed) => (
                    <div key={feed._id} className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-200">{feed.mealType} ({feed.menuItem || 'Standard'})</span>
                        <div className="flex text-amber-400">
                          {Array.from({ length: feed.rating }).map((_, i) => (
                            <span key={i}>★</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 mt-2 truncate">{feed.comment || 'No comment provided'}</p>
                      <span className="text-[9px] text-slate-500 block mt-1">{new Date(feed.date).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-slate-400">No mess ratings submitted yet.</p>
                </div>
              )}
            </div>

            {/* Visitor Tracker Quick Card */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-4 mb-4">
                <h3 className="font-bold text-slate-100 flex items-center gap-2">
                  <Users className="text-brand-400 w-5 h-5" />
                  <span>My Visitor History</span>
                </h3>
                <Link to="/student/visitors" className="text-xs text-brand-400 font-bold hover:text-brand-300 flex items-center gap-1">
                  <span>See Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {visitors.length > 0 ? (
                <div className="space-y-3">
                  {visitors.slice(0, 3).map((vis) => (
                    <div key={vis._id} className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-xs text-slate-200">{vis.name} ({vis.relationship})</h4>
                        <span className="text-[10px] text-slate-400 block mt-1">In: {new Date(vis.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <Badge type={vis.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-slate-400">No registered visits on your record.</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
