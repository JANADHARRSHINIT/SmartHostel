import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import Badge from '../../components/Badge';
import { ShieldAlert, RefreshCw, X, Clock, HelpCircle } from 'lucide-react';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  
  // Status transition states
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateComment, setUpdateComment] = useState('');
  const [updating, setUpdating] = useState(false);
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

  // Filters
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      let queryParams = [];
      if (priorityFilter) queryParams.push(`priority=${priorityFilter}`);
      if (statusFilter) queryParams.push(`status=${statusFilter}`);
      
      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const res = await api.get(`/complaints${queryString}`);
      setComplaints(res.data);
    } catch (err) {
      console.error('Error fetching complaints list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [priorityFilter, statusFilter]);

  const openStatusModal = (complaint) => {
    setSelectedComplaint(complaint);
    setUpdateStatus(complaint.status);
    setUpdateComment('');
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!updateStatus) return;

    setUpdating(true);
    try {
      await api.put(`/complaints/${selectedComplaint._id}/status`, {
        status: updateStatus,
        comment: updateComment
      });
      setSelectedComplaint(null);
      fetchComplaints();
    } catch (err) {
      alert('Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Student Complaints Desk" />
      
      <main className="flex-grow p-8 space-y-6 overflow-y-auto">
        
        {/* Filters Bar */}
        <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
            <h3 className="font-bold text-slate-200 flex items-center gap-2 text-sm uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 text-brand-400" />
              <span>Search Filters</span>
            </h3>
            <button
              onClick={() => {
                setPriorityFilter('');
                setStatusFilter('');
              }}
              className="text-xs text-brand-400 font-bold hover:text-brand-300 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Priority Filter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Priority Level</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
              >
                <option value="">All Priorities</option>
                <option value="High">🔴 High Priority</option>
                <option value="Medium">🟠 Medium Priority</option>
                <option value="Low">🟢 Low Priority</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Ticket Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 focus:outline-none focus:border-brand-500 text-xs font-semibold"
              >
                <option value="">All Statuses</option>
                <option value="Submitted">Submitted (New)</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Complaints Table */}
        <div className="glass-card rounded-2xl p-6">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
            </div>
          ) : complaints.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="pb-3 pl-4">Student</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Title / Location</th>
                    <th className="pb-3">Priority</th>
                    <th className="pb-3">Filed Date</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 pr-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-xs">
                  {complaints.map((comp) => (
                    <tr key={comp._id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 pl-4 font-bold text-slate-200">
                        <div>
                          <span>{comp.student?.name}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{comp.student?.studentId} • {comp.student?.phone}</span>
                        </div>
                      </td>
                      <td className="py-4 font-semibold">
                        <span className="bg-slate-850 px-2 py-0.5 border border-slate-700 rounded text-[10px] text-slate-300">
                          {comp.category}
                        </span>
                      </td>
                      <td className="py-4">
                        <div>
                          <span className="font-bold text-slate-200 block">{comp.title}</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Location: {comp.location}</span>
                        </div>
                      </td>
                      <td className="py-4">
                        <Badge type={comp.priority} />
                      </td>
                      <td className="py-4 text-slate-400 font-medium">
                        {new Date(comp.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4">
                        <Badge type={comp.status} />
                      </td>
                      <td className="py-4 pr-4 text-right">
                        <button
                          onClick={() => openStatusModal(comp)}
                          className="px-3.5 py-1.5 bg-brand-500/10 text-brand-400 border border-brand-500/20 hover:bg-brand-500 hover:text-white font-bold rounded-xl text-[10px] uppercase transition-colors"
                        >
                          Manage Ticket
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <ShieldAlert className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm">No student tickets logged on this criteria.</p>
            </div>
          )}
        </div>

        {/* Manage status Modal */}
        {selectedComplaint && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-card rounded-2xl w-full max-w-xl shadow-2xl relative">
              <button
                onClick={() => setSelectedComplaint(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-6 border-b border-slate-800">
                <span className="text-[10px] text-brand-400 font-bold uppercase tracking-widest block mb-1">
                  Ticket #{selectedComplaint._id.slice(-6)}
                </span>
                <h4 className="font-bold text-slate-100 text-lg">
                  {selectedComplaint.title}
                </h4>
              </div>

              <div className="p-6 space-y-5">
                {/* Details layout */}
                <div className="grid grid-cols-2 gap-4 bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Filed By:</span>
                    <span className="text-slate-200 font-semibold block mt-0.5">
                      {selectedComplaint.student?.name} ({selectedComplaint.student?.studentId})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Contact Info:</span>
                    <span className="text-slate-200 font-semibold block mt-0.5">
                      {selectedComplaint.student?.phone} / {selectedComplaint.student?.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Location:</span>
                    <span className="text-slate-200 font-semibold block mt-0.5">
                      {selectedComplaint.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Ticket Severity:</span>
                    <span className="block mt-0.5"><Badge type={selectedComplaint.priority} /></span>
                  </div>
                  <div className="col-span-2 border-t border-slate-800 pt-3 mt-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold mb-1">Issue Description:</span>
                    <p className="text-slate-300 font-medium leading-relaxed leading-5">
                      {selectedComplaint.description}
                    </p>
                  </div>
                </div>

                {/* Audit Comments history */}
                <div className="border-t border-slate-850 pt-4">
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Timeline Audit Trail & Chat History</span>
                  </h5>
                  <div className="max-h-28 overflow-y-auto pl-2 space-y-3 relative border-l border-slate-800 ml-1">
                    {selectedComplaint.history?.map((hist, idx) => (
                      <div key={idx} className="relative pl-4">
                        <span className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-slate-700"></span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-300">{hist.status}</span>
                          <span className="text-[9px] text-slate-500">
                            {new Date(hist.updatedAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{hist.comment}</p>
                      </div>
                    ))}
                  </div>

                  {/* Quick Chat Reply */}
                  <form onSubmit={handleCommentSubmit} className="mt-4 flex gap-2 border-t border-slate-800/60 pt-3">
                    <input
                      type="text"
                      placeholder="Type a chat response directly to the student..."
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
                      {commenting ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </div>

                {/* Status modifier Form */}
                <form onSubmit={handleUpdateStatus} className="border-t border-slate-850 pt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Next Audit Status</label>
                      <select
                        value={updateStatus}
                        onChange={(e) => setUpdateStatus(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                        required
                      >
                        <option value="Submitted">Submitted (New)</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Action Remark / Comment</label>
                      <input
                        type="text"
                        placeholder="e.g. Assigned to plumber, completed task"
                        value={updateComment}
                        onChange={(e) => setUpdateComment(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-650 text-xs font-semibold focus:outline-none focus:border-brand-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedComplaint(null)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 font-bold text-xs rounded-xl text-slate-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={updating}
                      className="px-4 py-2 bg-brand-500 hover:bg-brand-600 font-bold text-xs rounded-xl text-white transition-colors"
                    >
                      {updating ? 'Updating...' : 'Save Audit Trail'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminComplaints;
