import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Award, Network, Building2 } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', name: 'Dashboard', icon: LayoutDashboard },
    { to: '/people', name: 'People', icon: Users },
    { to: '/career-match', name: 'Career Match', icon: Award },
    { to: '/explore', name: 'Graph Explorer', icon: Network },
    { to: '/companies', name: 'Companies', icon: Building2 },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 shrink-0">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold shadow-md shadow-brand-500/20">
          SG
        </div>
        <div>
          <h1 className="font-bold text-lg text-white leading-tight">SkillGraph</h1>
          <p className="text-xs text-slate-400">Career Intelligence</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/10'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`
              }
            >
              <Icon size={18} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-950/60 rounded-lg p-3 border border-slate-800/80">
          <p className="text-xs text-slate-400 font-medium">Database Node</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">CognoDB Connected</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
