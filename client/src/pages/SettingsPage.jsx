import React from 'react';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { Settings, Globe, Shield, Bell } from 'lucide-react';

export const SettingsPage = () => {
  const { lang, setLanguage, t } = useLanguage();

  return (
    <SmartFarmingLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Title */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200 text-slate-800 text-xs font-bold mb-2">
            <Settings className="w-4 h-4 text-slate-600" />
            <span>{lang === 'kn' ? 'ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸಂಯೋಜನೆಗಳು' : 'Platform Configuration'}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('settings_title')}</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {lang === 'kn'
              ? 'ಭಾಷೆ, ಮಣ್ಣಿನ ಮೌಲ್ಯ ಪ್ರಮಾಣಗಳು ಹಾಗೂ ವ್ಯವಸ್ಥೆಯ ಸಂಯೋಜನೆಗಳು'
              : 'Manage unit preferences, display language, and system configurations'}
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span className="font-extrabold text-slate-900 text-sm block">
                {lang === 'kn' ? 'ಆದ್ಯತೆಯ ಭಾಷೆ' : 'Preferred Language'}
              </span>
              <span className="text-xs text-slate-500">
                {lang === 'kn' ? 'ಇಂಟರ್ಫೇಸ್ ಭಾಷಾ ಆಯ್ಕೆ (English / ಕನ್ನಡ)' : 'Interface localization (English / Kannada)'}
              </span>
            </div>
            <select
              value={lang}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 text-xs font-bold text-slate-800 bg-slate-100 rounded-xl border border-slate-300 outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>

          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span className="font-extrabold text-slate-900 text-sm block">
                {lang === 'kn' ? 'ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳ ಪ್ರಮಾಣ' : 'Default Soil Nutrient Unit'}
              </span>
              <span className="text-xs text-slate-500">
                {lang === 'kn' ? 'ಪ್ರಮಾಣಿತ ಘಟಕ ಸ್ವರೂಪ' : 'Standard unit conversion format'}
              </span>
            </div>
            <select className="px-3 py-2 text-xs font-bold text-slate-800 bg-slate-100 rounded-xl border border-slate-300">
              <option value="kgha">kg/ha (Kilograms per Hectare)</option>
              <option value="ppm">ppm (Parts Per Million)</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="font-extrabold text-slate-900 text-sm block">
                {lang === 'kn' ? 'ಸಿಸ್ಟಮ್ ಸ್ಥಿತಿ' : 'System Mode'}
              </span>
              <span className="text-xs text-slate-500">AgriSense Smart Farming Engine v2.0.0</span>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
              {lang === 'kn' ? 'ಸಕ್ರಿಯವಾಗಿದೆ' : 'Online / Active'}
            </span>
          </div>
        </div>

      </div>
    </SmartFarmingLayout>
  );
};
