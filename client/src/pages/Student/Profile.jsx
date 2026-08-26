import React from 'react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { User, Mail, Phone, Hash, GraduationCap, Building2, Calendar, ClipboardList } from 'lucide-react';

const StudentProfile = () => {
  const { user } = useAuth();

  const profileItems = [
    { label: 'Register ID', value: user?.studentId || 'Not set', icon: Hash },
    { label: 'Gender', value: user?.gender || 'Not set', icon: User },
    { label: 'Email', value: user?.email || 'Not set', icon: Mail },
    { label: 'Phone', value: user?.phone || 'Not set', icon: Phone },
    { label: 'Department', value: user?.department || 'Not set', icon: GraduationCap },
    { label: 'Year of Study', value: user?.year || 'Not set', icon: Calendar },
    { label: 'Hostel Assignment', value: user?.hostelName || 'Not set', icon: Building2 },
    { label: 'Account Role', value: user?.role?.toUpperCase() || 'STUDENT', icon: ClipboardList }
  ];

  return (
    <div className="flex-1 bg-darkBg flex flex-col min-h-screen">
      <Navbar title="My Profile" />
      
      <main className="flex-grow p-8 overflow-y-auto max-w-4xl mx-auto w-full">
        <div className="glass-card rounded-2xl p-8 relative overflow-hidden">
          {/* Header Profile Info */}
          <div className="flex flex-col sm:flex-row items-center gap-6 border-b border-slate-700/50 pb-6 mb-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-400 text-white flex items-center justify-center font-bold text-3xl shadow-lg shadow-brand-500/20">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-extrabold text-slate-100">{user?.name}</h2>
              <p className="text-sm text-brand-400 font-semibold mt-1 uppercase tracking-wider">{user?.role} Account</p>
              <p className="text-xs text-slate-400 mt-0.5">Member since: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'August 2026'}</p>
            </div>
          </div>

          {/* Profile details grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {profileItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-slate-800 text-brand-400 border border-slate-750">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold block">{item.label}</span>
                    <span className="text-sm font-semibold text-slate-200 mt-0.5 block">{item.value}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-900/60 rounded-xl p-4 mt-8 border border-slate-800 text-xs text-center text-slate-400">
            Profile updates must be approved by the warden desk. Please contact <span className="font-semibold text-brand-400">warden@smarthostel.com</span> for details modifications.
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentProfile;
