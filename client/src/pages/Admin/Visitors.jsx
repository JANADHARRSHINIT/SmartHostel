import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import Badge from '../../components/Badge';
import { Users, Plus, LogIn, LogOut, CheckCircle2, UserCheck, Clock, Search, Ticket, X } from 'lucide-react';

const AdminVisitors = () => {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inside'); // 'inside' or 'all'
  const [search, setSearch] = useState('');
  const [selectedPass, setSelectedPass] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [visitingStudentName, setVisitingStudentName] = useState('');
  const [studentIdOrRoom, setStudentIdOrRoom] = useState('');
  const [relationship, setRelationship] = useState('Parent');
  const [purpose, setPurpose] = useState('');

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchVisitors = async () => {
    try {
      let queryParams = [];
      if (activeTab === 'inside') {
        queryParams.push('status=Inside');
      }
      if (search) {
        queryParams.push(`search=${encodeURIComponent(search)}`);
      }
      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      
      const res = await api.get(`/visitors${queryString}`);
      setVisitors(res.data);
    } catch (err) {
      console.error('Error fetching visitors list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, [activeTab, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!name || !phone || !visitingStudentName || !studentIdOrRoom || !purpose) {
      setFormError('Please enter all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/visitors', {
        name,
        phone,
        gender,
        visitingStudentName,
        studentIdOrRoom,
        relationship,
        purpose
      });
      setFormSuccess('Visitor entry recorded successfully!');
      setName('');
      setPhone('');
      setGender('Male');
      setVisitingStudentName('');
      setStudentIdOrRoom('');
      setRelationship('Parent');
      setPurpose('');
      fetchVisitors();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to record entry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkExit = async (visitorId) => {
    try {
      await api.put(`/visitors/${visitorId}/exit`);
      fetchVisitors();
    } catch (err) {
      alert('Failed to mark visitor exit.');
    }
  };

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="Visitor Entry & Exit Tracking Desk" />
      
      <main className="flex-grow p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto">
        
        {/* Left Column: Record Entry Check-in Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-slate-100 flex items-center gap-2 border-b border-slate-700/50 pb-4 mb-4">
              <UserCheck className="text-brand-400 w-5 h-5" />
              <span>Record Visitor Entry</span>
            </h3>

            {formSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                {formSuccess}
              </div>
            )}

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Visitor Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Visitor Name *</label>
                <input
                  type="text"
                  placeholder="Visitor's Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                  required
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Phone Number *</label>
                <input
                  type="tel"
                  placeholder="10 digit phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                  required
                />
              </div>

              {/* Gender & Relationship */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Relationship *</label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                  >
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Friend">Friend</option>
                    <option value="Relative">Relative</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Visiting Student Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Visiting Student Name *</label>
                  <input
                    type="text"
                    placeholder="Student's Name"
                    value={visitingStudentName}
                    onChange={(e) => setVisitingStudentName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Student ID / Room *</label>
                  <input
                    type="text"
                    placeholder="e.g. STU001 or A-101"
                    value={studentIdOrRoom}
                    onChange={(e) => setStudentIdOrRoom(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500"
                    required
                  />
                </div>
              </div>

              {/* Purpose */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Purpose of Visit *</label>
                <textarea
                  rows="3"
                  placeholder="Detailed purpose..."
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-500 resize-none"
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
                    <span>Record Entry (Check-In)</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Middle/Right Columns: Visitors tracking table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            
            {/* Header controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-700/50 pb-4 mb-6">
              
              {/* Tab toggles */}
              <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab('inside')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'inside'
                      ? 'bg-brand-500 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Currently Inside
                </button>
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'all'
                      ? 'bg-brand-500 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Visitor Registry Log
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Search visitor / student / phone"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 bg-slate-900 border border-slate-700/50 rounded-xl text-slate-200 placeholder-slate-550 text-xs font-semibold focus:outline-none focus:border-brand-500"
                />
              </div>

            </div>

            {/* List */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
              </div>
            ) : visitors.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <th className="pb-3 pl-4">Visitor</th>
                      <th className="pb-3">Visiting Student</th>
                      <th className="pb-3">Purpose</th>
                      <th className="pb-3">In Time</th>
                      <th className="pb-3">Out Time</th>
                      <th className="pb-3 pr-4 text-right">Status / Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 text-xs">
                    {visitors.map((vis) => (
                      <tr key={vis._id} className="hover:bg-slate-800/20 transition-colors">
                        {/* Visitor Contact details */}
                        <td className="py-4 pl-4 font-bold text-slate-200">
                          <div>
                            <span>{vis.name}</span>
                            <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">{vis.relationship} • {vis.phone}</span>
                          </div>
                        </td>

                        {/* Student Detail */}
                        <td className="py-4 font-semibold text-slate-300">
                          <div>
                            <span>{vis.visitingStudentName}</span>
                            <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">ID: {vis.studentIdOrRoom}</span>
                          </div>
                        </td>

                        {/* Purpose */}
                        <td className="py-4 text-slate-400 font-medium max-w-[150px] truncate" title={vis.purpose}>
                          {vis.purpose}
                        </td>

                        {/* In Time */}
                        <td className="py-4 text-slate-400 font-medium">
                          <div className="flex items-center gap-1">
                            <LogIn className="w-3.5 h-3.5 text-brand-400" />
                            <span>{new Date(vis.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <span className="text-[9px] text-slate-500 block mt-0.5">{new Date(vis.entryTime).toLocaleDateString()}</span>
                        </td>

                        {/* Out Time */}
                        <td className="py-4 text-slate-400 font-medium">
                          {vis.exitTime ? (
                            <>
                              <div className="flex items-center gap-1">
                                <LogOut className="w-3.5 h-3.5 text-slate-500" />
                                <span>{new Date(vis.exitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <span className="text-[9px] text-slate-500 block mt-0.5">{new Date(vis.exitTime).toLocaleDateString()}</span>
                            </>
                          ) : (
                            <span className="text-violet-400 font-semibold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              Inside
                            </span>
                          )}
                        </td>

                        {/* Status / Checkout Action */}
                        <td className="py-4 pr-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setSelectedPass(vis)}
                              className="p-1.5 rounded-lg bg-slate-800 text-brand-400 hover:bg-brand-500 hover:text-white border border-slate-750 transition-all"
                              title="View Gate Pass"
                            >
                              <Ticket className="w-3.5 h-3.5" />
                            </button>
                            {vis.status === 'Inside' ? (
                              <button
                                onClick={() => handleMarkExit(vis._id)}
                                className="px-3.5 py-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white font-bold rounded-xl text-[10px] uppercase transition-colors"
                              >
                                Check-Out
                              </button>
                            ) : (
                              <Badge type="exited" />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-sm">
                  {activeTab === 'inside' 
                    ? 'No visitors currently inside the campus hostel.' 
                    : 'No visitors recorded on register.'}
                </p>
              </div>
            )}

          </div>
        </div>

      </main>

      {/* Security Gate Pass Modal Overlay */}
      {selectedPass && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative border-brand-500/25">
            <button 
              onClick={() => setSelectedPass(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Ticket Header */}
            <div className="bg-brand-500 p-6 text-center text-white relative">
              <div className="absolute top-2 left-4 text-[9px] tracking-widest font-extrabold uppercase opacity-60">SmartHostel System</div>
              <h4 className="text-lg font-extrabold tracking-tight mt-2">SECURITY GATE PASS</h4>
              <span className="text-[10px] bg-slate-950/25 px-2 py-0.5 rounded font-bold inline-block mt-1">STATUS: {selectedPass.status}</span>
            </div>

            {/* Ticket Details */}
            <div className="p-6 space-y-4 bg-slate-900/90 text-xs">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Visitor Name</span>
                <span className="font-bold text-slate-200 text-right">{selectedPass.name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Relationship</span>
                <span className="font-bold text-slate-200 text-right">{selectedPass.relationship}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Destination Student</span>
                <span className="font-bold text-slate-200 text-right">{selectedPass.visitingStudentName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Student ID / Room</span>
                <span className="font-bold text-slate-200 text-right">{selectedPass.studentIdOrRoom}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Inbound Time</span>
                <span className="font-bold text-slate-200 text-right">{new Date(selectedPass.entryTime).toLocaleString()}</span>
              </div>
              {selectedPass.exitTime && (
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Outbound Time</span>
                  <span className="font-bold text-slate-200 text-right">{new Date(selectedPass.exitTime).toLocaleString()}</span>
                </div>
              )}
              
              {/* Dotted Tear-off separator */}
              <div className="relative my-4 flex items-center justify-between">
                <div className="absolute -left-8 w-4 h-4 bg-darkBg rounded-full border-r border-slate-800"></div>
                <div className="border-t border-dashed border-slate-700/60 w-full"></div>
                <div className="absolute -right-8 w-4 h-4 bg-darkBg rounded-full border-l border-slate-800"></div>
              </div>

              {/* Mock QR Code Graphic */}
              <div className="flex flex-col items-center pt-2">
                <div className="w-24 h-24 bg-white p-2 rounded-xl flex items-center justify-center border border-slate-750">
                  <svg viewBox="0 0 100 100" className="w-20 h-20 text-slate-900">
                    <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z" fill="currentColor"/>
                    <path d="M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z" fill="currentColor"/>
                    <path d="M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z" fill="currentColor"/>
                    <path d="M35,15 h5 v10 h-5 z M45,5 h15 v5 h-15 z M50,15 h10 v20 h-10 z M35,35 h15 v5 h-15 z" fill="currentColor"/>
                    <path d="M70,35 h15 v5 h-15 z M80,45 h20 v10 h-20 z M75,60 h10 v10 h-10 z M90,70 h5 v15 h-5 z" fill="currentColor"/>
                    <path d="M0,35 h10 v10 h-10 z M15,45 h10 v10 h-10 z M35,70 h15 v5 h-15 z M35,80 h25 v10 h-25 z" fill="currentColor"/>
                  </svg>
                </div>
                <span className="text-[9px] text-slate-500 tracking-wider uppercase font-bold mt-2">Gate Pass Token: {selectedPass._id.slice(-8)}</span>
              </div>
            </div>
            
            {/* Action Bar */}
            <div className="bg-slate-950/60 p-4 border-t border-slate-800 text-center">
              <button 
                onClick={() => window.print()}
                className="text-xs font-bold text-brand-400 hover:text-brand-300"
              >
                Print Security gate Ticket Pass
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVisitors;
