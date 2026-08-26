import React from 'react';

const Badge = ({ type, text }) => {
  const getStyle = () => {
    switch (type.toLowerCase()) {
      // Priorities
      case 'high':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'medium':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'low':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      
      // Statuses
      case 'submitted':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'in progress':
        return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'resolved':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'closed':
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
      
      // Room states
      case 'available':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'partially occupied':
        return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
      case 'full':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'under maintenance':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
        
      // Visitor states
      case 'inside':
        return 'bg-violet-500/10 text-violet-400 border border-violet-500/20 animate-pulse';
      case 'exited':
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
      
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full tracking-wide inline-flex items-center gap-1.5 uppercase ${getStyle()}`}>
      {type.toLowerCase() === 'inside' && (
        <span className="w-1.5 h-1.5 rounded-full bg-violet-400"></span>
      )}
      {text || type}
    </span>
  );
};

export default Badge;
