import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  BedDouble, 
  AlertTriangle, 
  Utensils, 
  Users, 
  User as UserIcon, 
  LogOut, 
  ShieldAlert, 
  ClipboardList
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentLinks = [
    { path: '/student', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/student/rooms', name: 'Room Availability', icon: BedDouble },
    { path: '/student/complaints', name: 'My Complaints', icon: AlertTriangle },
    { path: '/student/mess', name: 'Mess Feedback', icon: Utensils },
    { path: '/student/visitors', name: 'Visitor Info', icon: Users },
    { path: '/student/profile', name: 'My Profile', icon: UserIcon }
  ];

  const adminLinks = [
    { path: '/admin', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/rooms', name: 'Room Management', icon: BedDouble },
    { path: '/admin/complaints', name: 'Complaints Desk', icon: ShieldAlert },
    { path: '/admin/mess', name: 'Mess Feedback', icon: Utensils },
    { path: '/admin/visitors', name: 'Visitor Management', icon: Users },
    { path: '/admin/profile', name: 'Admin Profile', icon: UserIcon }
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <aside className="w-64 bg-darkCard border-r border-darkBorder flex flex-col justify-between h-screen sticky top-0">
      <div className="flex flex-col">
        {/* Brand Logo */}
        <div className="p-6 border-b border-darkBorder flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <BedDouble className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-slate-100 tracking-tight leading-none">SmartHostel</h2>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1 block">PG Management</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/student' || link.path === '/admin'}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 ${
                    isActive 
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-darkBorder space-y-4">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center font-bold text-slate-200">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-bold text-sm text-slate-200 truncate">{user?.name}</h4>
            <span className="text-xs text-brand-400 font-semibold uppercase">{user?.role}</span>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
