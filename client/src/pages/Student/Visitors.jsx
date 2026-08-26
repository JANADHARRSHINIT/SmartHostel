import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import Navbar from '../../components/Navbar';
import Badge from '../../components/Badge';
import { Users, Clock, LogIn, LogOut, Ticket, X } from 'lucide-react';

const StudentVisitors = () => {
  const { user } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPass, setSelectedPass] = useState(null);

  useEffect(() => {
    const fetchVisitors = async () => {
      if (!user) return;
      try {
        const res = await api.get(`/visitors?search=${encodeURIComponent(user.name)}`);
        setVisitors(res.data);
      } catch (err) {
        console.error('Error fetching student visitor logs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVisitors();
  }, [user]);

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="My Visitors Log" />
      
      <main className="flex-grow p-8 overflow-y-auto">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 border-b border-slate-700/50 pb-4 mb-6">
            <Users className="text-brand-400 w-5 h-5" />
            <h3 className="font-bold text-slate-100">Visitor Check-In History</h3>
          </div>

          <p className="text-xs text-slate-400 mb-6 bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            Below is the list of visitors registered at the entrance gate checking in to visit you. Security guidelines require all guests to leave the hostel campus by 9:00 PM.
          </p>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
            </div>
          ) : visitors.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="pb-3 pl-4">Visitor Name</th>
                    <th className="pb-3">Relationship</th>
                    <th className="pb-3">Contact</th>
                    <th className="pb-3">Purpose</th>
                    <th className="pb-3">Entry Time</th>
                    <th className="pb-3">Exit Time</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 pr-4 text-right">Security Pass</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-xs">
                  {visitors.map((vis) => (
                    <tr key={vis._id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-4 pl-4 font-bold text-slate-200">{vis.name}</td>
                      <td className="py-4 text-slate-300 font-medium">
                        <span className="bg-slate-800 px-2 py-1 border border-slate-700 rounded-lg text-[10px]">
                          {vis.relationship}
                        </span>
                      </td>
                      <td className="py-4 text-slate-400 font-medium">{vis.phone}</td>
                      <td className="py-4 text-slate-400 font-medium max-w-xs truncate" title={vis.purpose}>
                        {vis.purpose}
                      </td>
                      <td className="py-4 text-slate-400 font-medium">
                        <div className="flex items-center gap-1.5">
                          <LogIn className="w-3.5 h-3.5 text-brand-400" />
                          <span>{new Date(vis.entryTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                        </div>
                      </td>
                      <td className="py-4 text-slate-400 font-medium">
                        {vis.exitTime ? (
                          <div className="flex items-center gap-1.5">
                            <LogOut className="w-3.5 h-3.5 text-slate-500" />
                            <span>{new Date(vis.exitTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                        ) : (
                          <span className="text-violet-400 font-bold flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            Still Inside
                          </span>
                        )}
                      </td>
                      <td className="py-4">
                        <Badge type={vis.status} />
                      </td>
                      <td className="py-4 pr-4 text-right">
                        <button
                          onClick={() => setSelectedPass(vis)}
                          className="px-2.5 py-1.5 bg-brand-500/10 text-brand-400 border border-brand-500/20 hover:bg-brand-500 hover:text-white font-bold rounded-xl text-[10px] uppercase transition-all duration-200 inline-flex items-center gap-1"
                        >
                          <Ticket className="w-3 h-3" />
                          <span>View Pass</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm">No visitor entries have been recorded under your name.</p>
            </div>
          )}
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

export default StudentVisitors;
