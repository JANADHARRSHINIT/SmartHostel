import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import Badge from '../../components/Badge';
import { AlertTriangle, Plus, ClipboardList, Clock, CheckCircle2 } from 'lucide-react';

const StudentComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('Low');
  
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [newComment, setNewComment] = useState('');
  const [commenting, setCommenting] = useState(false);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment || !selectedComplaint) return;

    setCommenting(true);
    try {
      const res = await api.put(`/complaints/${selectedComplaint._id}/comment`, { comment: newComment });
      setSelectedComplaint(res.data);
      setComplaints(prev => prev.map(c => c._id === res.data._id ? res.data : c));
      setNewComment('');
    } catch (err) {
      alert('Failed to send comment.');
    } finally {
      setCommenting(false);
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints/my');
      setComplaints(res.data);
    } catch (err) {
      console.error('Error fetching complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!title || !category || !description || !location) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/complaints', {
        title,
        category,
        description,
        location,
        priority
      });
      setSuccessMsg('Complaint raised successfully!');
      setTitle('');
      setCategory('');
      setDescription('');
      setLocation('');
      setPriority('Low');
      fetchComplaints();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Maintenance Desk & Tickets" />
      
      <main className="flex-grow p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto">
        
        {/* Left Column: Submit Complaint Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-slate-100 flex items-center gap-2 border-b border-slate-700/50 pb-4 mb-4">
              <AlertTriangle className="text-brand-400 w-5 h-5" />
              <span>Raise a Maintenance Ticket</span>
            </h3>

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                {successMsg}
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Ticket Title</label>
                <input
                  type="text"
                  placeholder="e.g. Water leak in washroom"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Wi-Fi">Wi-Fi</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Security">Security</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Location / Room Number</label>
                <input
                  type="text"
                  placeholder="e.g. Room A-101 bathroom"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                  required
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Priority Level</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
                >
                  <option value="Low">🟢 Low Priority</option>
                  <option value="Medium">🟠 Medium Priority</option>
                  <option value="High">🔴 High Priority</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Description of Issue</label>
                <textarea
                  rows="4"
                  placeholder="Please describe the issue in detail so maintenance team can prepare..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-500 text-xs font-semibold resize-none"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-lg shadow-brand-500/10"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>File Ticket</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Middle/Right Columns: Track Ticket History */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-slate-100 flex items-center gap-2 border-b border-slate-700/50 pb-4 mb-4">
              <ClipboardList className="text-brand-400 w-5 h-5" />
              <span>Ticket Logs and Tracking History</span>
            </h3>

            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
              </div>
            ) : complaints.length > 0 ? (
              <div className="space-y-4">
                {complaints.map((comp) => (
                  <div 
                    key={comp._id} 
                    onClick={() => setSelectedComplaint(selectedComplaint?._id === comp._id ? null : comp)}
                    className={`p-5 bg-slate-900/40 border rounded-xl cursor-pointer hover:border-slate-600 transition-all duration-200 ${
                      selectedComplaint?._id === comp._id ? 'border-brand-500 bg-slate-900/80 shadow-md' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-sm text-slate-200">{comp.title}</h4>
                          <span className="text-[10px] bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded-md font-semibold">{comp.category}</span>
                          <Badge type={comp.priority} />
                        </div>
                        <p className="text-xs text-slate-400 mt-2 line-clamp-2">{comp.description}</p>
                        <div className="flex gap-4 items-center text-[10px] text-slate-500 mt-3 font-semibold">
                          <span>Location: {comp.location}</span>
                          <span>Filed: {new Date(comp.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Badge type={comp.status} />
                    </div>

                    {/* Expandable History Auditing & Chat timeline */}
                    {selectedComplaint?._id === comp._id && (
                      <div className="mt-5 pt-4 border-t border-slate-800 space-y-3 cursor-default" onClick={(e) => e.stopPropagation()}>
                        <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-brand-400" />
                          <span>Status & Message Log</span>
                        </h5>
                        
                        <div className="relative border-l border-slate-800 pl-4 ml-2 space-y-4">
                          {comp.history?.map((hist, idx) => (
                            <div key={idx} className="relative">
                              <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-slate-700 border border-darkBg"></span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-300">{hist.status}</span>
                                <span className="text-[9px] text-slate-500">{new Date(hist.updatedAt).toLocaleString()}</span>
                              </div>
                              <p className="text-xs text-slate-400 mt-1 font-medium">{hist.comment || 'No status comments left.'}</p>
                            </div>
                          ))}
                        </div>

                        {/* Chat input block */}
                        <form onSubmit={handleCommentSubmit} className="mt-4 flex gap-2 border-t border-slate-800/60 pt-4" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            placeholder="Type a message or response to warden..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="flex-grow px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-600 text-xs font-semibold focus:outline-none focus:border-brand-500"
                            required
                          />
                          <button
                            type="submit"
                            disabled={commenting}
                            className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                          >
                            {commenting ? 'Sending...' : 'Send'}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <ClipboardList className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm">You have not registered any maintenance tickets yet.</p>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
};

export default StudentComplaints;
