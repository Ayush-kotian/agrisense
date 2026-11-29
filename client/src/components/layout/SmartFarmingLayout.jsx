import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  LayoutDashboard, FileText, Sprout, CloudSun, TrendingUp, DollarSign,
  Droplets, History, User, Settings, ArrowLeft, Menu, X, LogOut, Globe, Bug
} from 'lucide-react';

export const SmartFarmingLayout = ({ children }) => {
  const { user, logoutUser } = useAuth();
  const { lang, setLanguage, t, translateName } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { name: t('nav_dashboard'), path: '/dashboard', icon: LayoutDashboard },
    { name: t('nav_soil'), path: '/soil', icon: FileText },
    { name: t('nav_crop'), path: '/crop', icon: Sprout },
    { name: t('nav_disease'), path: '/pest-detection', icon: Bug },
    { name: t('nav_weather'), path: '/weather', icon: CloudSun },
    { name: t('nav_market'), path: '/market', icon: TrendingUp },
    { name: t('nav_profit'), path: '/profit', icon: DollarSign },
    { name: t('nav_irrigation'), path: '/irrigation', icon: Droplets },
    { name: t('nav_history'), path: '/history', icon: History },
    { name: t('nav_profile'), path: '/profile', icon: User },
    { name: t('nav_settings'), path: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0 sticky top-0 h-screen overflow-y-auto custom-scrollbar">
        
        {/* Brand */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <Link to="/modules" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-farm-600 flex items-center justify-center text-white font-bold shadow-md shadow-farm-600/30">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight">AgriSense</span>
              <span className="text-[9px] text-farm-400 font-bold uppercase tracking-wider block -mt-1">
                Smart Farming
              </span>
            </div>
          </Link>
        </div>

        {/* Language Switcher Dropdown */}
        <div className="px-3 pt-3">
          <div className="flex items-center justify-between bg-slate-800/90 px-3 py-2 rounded-xl border border-slate-700">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <Globe className="w-3.5 h-3.5 text-farm-400" />
              <span>Language:</span>
            </div>
            <select
              value={lang}
              onChange={(e) => setLanguage(e.target.value)}
              className="text-xs font-extrabold text-farm-400 bg-transparent outline-none cursor-pointer"
            >
              <option value="en" className="bg-slate-900 text-white">English</option>
              <option value="kn" className="bg-slate-900 text-white">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>
        </div>

        {/* Back to Module Selection Button */}
        <div className="p-3">
          <Link
            to="/modules"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors w-full"
          >
            <ArrowLeft className="w-4 h-4 text-farm-400" />
            <span>{t('nav_modules')}</span>
          </Link>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-farm-600 text-white shadow-md shadow-farm-600/30 font-bold'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-farm-600 text-white font-bold flex items-center justify-center text-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'F'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{translateName(user?.name)}</p>
              <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => { logoutUser(); navigate('/login'); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
            title={t('nav_logout')}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Mobile Top Header bar */}
      <div className="md:hidden bg-slate-900 text-white border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-farm-600 flex items-center justify-center text-white font-bold">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-base">AgriSense</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Language Switcher */}
          <select
            value={lang}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-xs font-bold text-farm-400 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700 outline-none cursor-pointer"
          >
            <option value="en" className="bg-slate-900 text-white">EN</option>
            <option value="kn" className="bg-slate-900 text-white">ಕನ್ನಡ</option>
          </select>

          <Link to="/modules" className="p-1.5 text-xs font-semibold text-farm-400 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-xs flex justify-end">
          <div className="w-4/5 max-w-xs bg-slate-900 text-slate-300 h-full p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                <span className="font-bold text-white text-sm">Navigation</span>
                <button onClick={() => setMobileOpen(false)} className="text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <Link
                to="/modules"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 mb-3 rounded-xl text-xs font-bold text-farm-400 bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('nav_modules')}
              </Link>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                          isActive
                            ? 'bg-farm-600 text-white font-bold'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <button
                onClick={() => { logoutUser(); navigate('/login'); }}
                className="flex items-center gap-2 text-xs font-bold text-red-400 w-full px-3 py-2 rounded-xl bg-slate-800"
              >
                <LogOut className="w-4 h-4" />
                {t('nav_logout')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
        {children}
      </main>

    </div>
  );
};
