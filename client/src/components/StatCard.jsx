import React from 'react';

const StatCard = ({ title, value, icon: Icon, subtitle, color = 'brand' }) => {
  const getIconColor = () => {
    switch (color) {
      case 'red':
        return 'text-red-400 bg-red-500/10';
      case 'green':
        return 'text-emerald-400 bg-emerald-500/10';
      case 'blue':
        return 'text-blue-400 bg-blue-500/10';
      case 'yellow':
        return 'text-amber-400 bg-amber-500/10';
      case 'purple':
        return 'text-purple-400 bg-purple-500/10';
      default:
        return 'text-brand-400 bg-brand-500/10';
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-brand-500/5">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-semibold text-slate-400 tracking-wide uppercase">{title}</p>
          <h3 className="text-3xl font-bold mt-2 text-slate-100">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${getIconColor()}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {subtitle && (
        <p className="text-xs text-slate-400 mt-4 border-t border-slate-700/50 pt-3">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default StatCard;
