import React from 'react';
import { User, Bell } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const TopBar = ({ title = 'Dashboard' }) => {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-sm sticky top-0 z-10">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">{title}</h2>
      </div>

      {/* Right Side Widgets */}
      <div className="flex items-center gap-4">
        {/* Notification Icon */}
        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-all duration-200 relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
        </button>

        {/* User Status / Avatar */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-sm">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-slate-800">{user?.name || 'User'}</p>
            <p className="text-xs text-slate-400 font-medium">Pro Plan</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
