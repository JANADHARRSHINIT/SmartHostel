import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import StatCard from '../../components/StatCard';
import Badge from '../../components/Badge';
import { Utensils, Search, Star, RefreshCw, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';

const AdminMessFeedback = () => {
  const [analytics, setAnalytics] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [mealTypeFilter, setMealTypeFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Summary Analytics
      const analRes = await api.get('/mess/analytics');
      setAnalytics(analRes.data);

      // 2. Fetch Feedback Detail Logs
      let queryParams = [];
      if (mealTypeFilter) queryParams.push(`mealType=${mealTypeFilter}`);
      if (ratingFilter) queryParams.push(`rating=${ratingFilter}`);
      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      
      const feedRes = await api.get(`/mess/feedback${queryString}`);
      setFeedbacks(feedRes.data);
    } catch (err) {
      console.error('Error fetching mess analysis details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [mealTypeFilter, ratingFilter]);

  const handleReset = () => {
    setMealTypeFilter('');
    setRatingFilter('');
  };

  if (loading && !analytics) {
    return (
      <div className="flex-1 bg-darkBg flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  const { summary, meals } = analytics || { summary: {}, meals: [] };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Mess Quality Review Panel" />
      
      <main className="flex-grow p-8 space-y-8 overflow-y-auto">
        {/* KPI Summaries */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard 
              title="Total Feedback Logs" 
              value={summary.totalFeedback} 
              icon={Utensils} 
              subtitle="Registered review entries"
              color="blue"
            />
            <StatCard 
              title="Average Meal Rating" 
              value={`${summary.averageRating} ★`} 
              icon={Star} 
              subtitle="Overall menu satisfaction index"
              color="yellow"
            />
            <StatCard 
              title="Positive Reviews" 
              value={summary.positiveFeedback} 
              icon={Star} 
              subtitle="Ratings of 4 or 5 stars"
              color="green"
            />
            <StatCard 
              title="Negative Reviews" 
              value={summary.negativeFeedback} 
              icon={AlertTriangle} 
              subtitle="Needs immediate review (1 & 2 stars)"
              color="red"
            />
          </div>
        )}

        {/* Charts & Filters splits */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Average rating charts */}
          <div className="glass-card rounded-2xl p-6 lg:col-span-1">
            <h3 className="text-slate-100 font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-brand-500" />
              <span>Averages per Meal Type</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={meals}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="meal" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" domain={[0, 5]} fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="avgRating" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={35}>
                    {meals.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.avgRating >= 4 ? '#10b981' : entry.avgRating <= 2.5 ? '#ef4444' : '#f59e0b'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Filtering Logs */}
          <div className="glass-card rounded-2xl p-6 lg:col-span-2 space-y-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-700/50 pb-4 mb-4">
                <h3 className="font-bold text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <Search className="w-4 h-4 text-brand-400" />
                  <span>Search Logs</span>
                </h3>
                <button
                  onClick={handleReset}
                  className="text-xs text-brand-400 font-bold hover:text-brand-300 flex items-center gap-1 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Search</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                {/* Meal type */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Meal Type</label>
                  <select
                    value={mealTypeFilter}
                    onChange={(e) => setMealTypeFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                  >
                    <option value="">All Meals</option>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                  </select>
                </div>

                {/* Stars filter */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Rating Score</label>
                  <select
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                  >
                    <option value="">All Ratings</option>
                    <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                    <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                    <option value="3">⭐⭐⭐ (3 Stars)</option>
                    <option value="2">⭐⭐ (2 Stars)</option>
                    <option value="1">⭐ (1 Star)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 text-xs font-semibold text-slate-400">
              💡 <span className="text-slate-300">Analysis Tip:</span> Review low ratings (1-2 Stars) to identify menu items that require immediate kitchen corrections.
            </div>
          </div>
        </div>

        {/* Detailed Reviews Table */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-slate-100 font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-750 pb-3">
            Meal Review Registry ({feedbacks.length})
          </h3>

          {feedbacks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="pb-3 pl-4">Student</th>
                    <th className="pb-3">Meal Type</th>
                    <th className="pb-3">Menu Item</th>
                    <th className="pb-3">Rating</th>
                    <th className="pb-3">Comment / Suggestion</th>
                    <th className="pb-3 pr-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-xs">
                  {feedbacks.map((feed) => (
                    <tr key={feed._id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 pl-4 font-bold text-slate-200">
                        <div>
                          <span>{feed.student?.name}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{feed.student?.studentId}</span>
                        </div>
                      </td>
                      <td className="py-4 font-semibold text-slate-300">{feed.mealType}</td>
                      <td className="py-4 font-medium text-slate-400">{feed.menuItem || 'Standard Menu'}</td>
                      <td className="py-4">
                        <div className="flex text-amber-400 text-sm">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3.5 h-3.5 ${
                                i < feed.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-4 text-slate-400 font-medium max-w-sm truncate" title={feed.comment}>
                        {feed.comment || 'No comment written'}
                      </td>
                      <td className="py-4 pr-4 text-right text-slate-500 font-medium">
                        {new Date(feed.date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <Utensils className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm">No feedback logs match the filter criteria.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminMessFeedback;
