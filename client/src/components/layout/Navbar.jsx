import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { Sprout, LayoutGrid, LogOut, User, Settings, ArrowLeft, Globe } from 'lucide-react';

export const Navbar = ({ showBackToModules = false }) => {
  const { user, logoutUser } = useAuth();
  const { lang, setLanguage, t, translateName } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-farm-600 flex items-center justify-center text-white shadow-md shadow-farm-600/20 group-hover:bg-farm-700 transition-colors">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-xl text-slate-900 tracking-tight flex items-center gap-1">
                Agri<span className="text-farm-600">Sense</span>
              </span>
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block -mt-1">
                Smart Farming AI
              </span>
            </div>
          </Link>

          {showBackToModules && (
            <Link
              to="/modules"
              className="ml-4 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('nav_modules')}</span>
            </Link>
          )}
        </div>

        {/* User Navigation / Language Switcher / Auth Buttons */}
        <div className="flex items-center gap-3">
          
          {/* Language Switcher Pill */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <Globe className="w-4 h-4 text-farm-600 shrink-0" />
            <select
              value={lang}
              onChange={(e) => setLanguage(e.target.value)}
              className="text-xs font-extrabold text-slate-800 bg-transparent outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>

          {user ? (
            <>
              <Link
                to="/modules"
                className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-farm-700 px-3 py-2 rounded-lg hover:bg-slate-50"
              >
                <LayoutGrid className="w-4 h-4" />
                <span>{t('nav_modules')}</span>
              </Link>
              <div className="h-4 w-[1px] bg-slate-200 hidden md:block"></div>
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
                  title={t('nav_profile')}
                >
                  <div className="w-8 h-8 rounded-lg bg-farm-100 text-farm-700 flex items-center justify-center font-bold text-sm">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'F'}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 hidden sm:inline-block max-w-[120px] truncate">
                    {translateName(user.name)}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title={t('nav_logout')}
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                {lang === 'kn' ? 'ಲಾಗಿನ್' : 'Login'}
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-farm-600 hover:bg-farm-700 shadow-md shadow-farm-600/20 transition-all"
              >
                {lang === 'kn' ? 'ನೋಂದಾಯಿಸಿ' : 'Get Started'}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
