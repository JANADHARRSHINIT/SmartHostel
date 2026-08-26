import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, Calendar, User } from 'lucide-react';

const Navbar = ({ title }) => {
  const { user } = useAuth();
  
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  return (
    <header className="h-20 bg-darkBg border-b border-darkBorder flex items-center justify-between px-8 sticky top-0 z-30">
      <div>
        <h1 className="text-xl font-bold text-slate-100">{title}</h1>
        <p className="text-xs text-slate-400 mt-0.5">Smart PG/Hostel Operations Hub</p>
      </div>

      <div className="flex items-center gap-6">
        {/* Date display */}
        <div className="flex items-center gap-2 text-slate-400 bg-slate-800/40 border border-slate-700/50 px-3.5 py-1.5 rounded-xl text-xs font-semibold">
          <Calendar className="w-4 h-4" />
          <span>{today}</span>
        </div>

        {/* Notifications (Mock) */}
        <button className="p-2 rounded-xl bg-slate-800/40 border border-slate-700/50 text-slate-400 hover:text-slate-200 transition-colors duration-200">
          <Bell className="w-4 h-4" />
        </button>

        {/* User profile identifier */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Logged in as</span>
            <span className="text-xs font-bold text-slate-200">{user?.email}</span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
