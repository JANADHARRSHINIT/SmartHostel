import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import StatCard from '../../components/StatCard';
import { 
  Users, 
  Home, 
  AlertTriangle, 
  Utensils, 
  Clock, 
  TrendingUp,
  LogOut,
  BedDouble,
  ShieldCheck
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line,
  CartesianGrid
} from 'recharts';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics');
        setData(res.data);
      } catch (err) {
        console.error('Error fetching dashboard analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex-1 bg-darkBg flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  const { cards, charts } = data;

  // Chart Palette Colors
  const COLORS = {
    Available: '#10b981',        // Emerald 500
    'Partially Occupied': '#0ea5e9', // Sky 500
    Full: '#f43f5e',            // Rose 500
    'Under Maintenance': '#f59e0b', // Amber 500
    
    High: '#ef4444',            // Red 500
    Medium: '#f59e0b',          // Amber 500
    Low: '#10b981',             // Emerald 500

    Submitted: '#3b82f6',       // Blue 500
    'In Progress': '#6366f1',   // Indigo 500
    Resolved: '#10b981',        // Emerald 500
    Closed: '#64748b'           // Slate 500
  };

  const getPieColor = (entry) => {
    return COLORS[entry.name] || '#3b82f6';
  };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Warden & Admin Command Center" />
      
      <main className="flex-grow p-8 space-y-8 overflow-y-auto">
        {/* KPI Cards Row 1 */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <StatCard 
            title="Total Students" 
            value={cards.students.total} 
            icon={Users}
            subtitle="Registered in the digital register"
            color="purple"
          />
          <StatCard 
            title="Room Occupancy" 
            value={`${cards.rooms.occupancyPercentage}%`} 
            icon={Home}
            subtitle={`${cards.rooms.occupiedBeds}/${cards.rooms.capacityBeds} beds occupied`}
            color="blue"
          />
          <StatCard 
            title="High Priority Tickets" 
            value={cards.complaints.high} 
            icon={AlertTriangle} 
            subtitle="Require immediate attention"
            color="red"
          />
          <StatCard 
            title="Avg Mess Rating" 
            value={`${cards.mess.averageRating} ★`} 
            icon={Utensils} 
            subtitle={`Based on ${cards.mess.totalFeedback} reviews`}
            color="yellow"
          />
          <StatCard 
            title="Visitors Inside" 
            value={cards.visitors.currentlyInside} 
            icon={Clock} 
            subtitle={`${cards.visitors.totalToday} logged entries today`}
            color="green"
          />
        </div>

        {/* Analytics Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Chart 1: Room Occupancy Status */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-slate-100 font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-brand-500" />
              <span>Room Occupancy Breakdown (By Room Count)</span>
            </h3>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.roomOccupancy}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {charts.roomOccupancy.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getPieColor(entry)} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} 
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Complaint Status Summary */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-slate-100 font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-500" />
              <span>Complaint Ticket Status Logs</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.complaintStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                    {charts.complaintStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#6366f1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Complaint Priority Summary */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-slate-100 font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-brand-500" />
              <span>Complaint Priority Tally</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.complaintPriority} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {charts.complaintPriority.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Mess Rating by Meal Type */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-slate-100 font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-brand-500" />
              <span>Average Mess Rating by Meal Type (1–5 Stars)</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.messRating}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" domain={[0, 5]} fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="rating" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Visitor Trends */}
          <div className="glass-card rounded-2xl p-6 lg:col-span-2">
            <h3 className="text-slate-100 font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-500" />
              <span>Visitor Entry Trends (Last 7 Days)</span>
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.visitorAnalytics.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
