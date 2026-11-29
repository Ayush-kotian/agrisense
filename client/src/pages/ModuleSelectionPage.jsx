import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  Sprout, Bug, ArrowRight, Sparkles, CheckCircle2, ShieldAlert,
  FileText, CloudSun, TrendingUp, DollarSign, Droplets, Cpu
} from 'lucide-react';

export const ModuleSelectionPage = () => {
  const { user } = useAuth();
  const { lang, t, translateName } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Welcome Banner */}
        <div className="mb-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-farm-100 text-farm-800 text-xs font-bold mb-4 border border-farm-200">
            <Sparkles className="w-4 h-4 text-farm-600" />
            <span>{t('welcome_back')} {translateName(user?.name || 'Ram')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
            {lang === 'kn' ? 'AgriSense ಕೃಷಿ ಸೇವೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ' : 'Select an AgriSense Service'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium">
            {lang === 'kn'
              ? 'ನಿಮ್ಮ ಕೃಷಿ ವಿಶ್ಲೇಷಣೆಗಾಗಿ ಸೂಕ್ತ ಕೃಷಿ ನಿರ್ಧಾರ ಬೆಂಬಲ ಮಾಡ್ಯೂಲ್ ಆಯ್ಕೆ ಮಾಡಿ.'
              : 'Choose an agricultural decision-support module to proceed with your farm analysis.'}
          </p>
        </div>

        {/* TWO PRIMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          
          {/* CARD 1: AgriSense Smart Farming (Main Implemented Module) */}
          <div className="bg-white rounded-3xl p-8 border-2 border-farm-500/30 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-farm-100 rounded-bl-full -z-0 opacity-50 group-hover:scale-110 transition-transform"></div>
            
            <div className="relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-farm-600 text-white flex items-center justify-center mb-6 shadow-lg shadow-farm-600/30">
                <Sprout className="w-8 h-8" />
              </div>

              <span className="text-xs font-extrabold text-farm-700 uppercase tracking-wider block mb-1">
                {lang === 'kn' ? 'ಮುಖ್ಯ ಸಕ್ರಿಯ ಮಾಡ್ಯೂಲ್' : 'PRIMARY IMPLEMENTED MODULE'}
              </span>
              <h2 className="text-2xl font-black text-slate-900 mb-3">
                🌱 {lang === 'kn' ? 'AgriSense ಸ್ಮಾರ್ಟ್ ಕೃಷಿ' : 'AgriSense Smart Farming'}
              </h2>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                {lang === 'kn'
                  ? 'ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ದತ್ತಾಂಶ, ನೈಜ-ಸಮಯದ ಹವಾಮಾನ, ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ವಿಶ್ಲೇಷಣೆ, ಲಾಭದ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ವಿವರಣಾತ್ಮಕ AI ಶಿಫಾರಸು.'
                  : 'AI-powered farming decision support using soil laboratory data, environmental weather, market analysis, profit prediction, and explainable AI insights.'}
              </p>

              {/* Module Feature Tags */}
              <div className="mb-8">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  {lang === 'kn' ? 'ಒಳಗೊಂಡಿರುವ ವೈಶಿಷ್ಟ್ಯಗಳು:' : 'Included Capabilities:'}
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <FileText className="w-4 h-4 text-farm-600" />
                    <span>{t('quick_soil')}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <Cpu className="w-4 h-4 text-farm-600" />
                    <span>{t('quick_crop')}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <Sparkles className="w-4 h-4 text-farm-600" />
                    <span>{t('btn_xai')}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <CloudSun className="w-4 h-4 text-farm-600" />
                    <span>{t('nav_weather')}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <TrendingUp className="w-4 h-4 text-farm-600" />
                    <span>{t('quick_market')}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <DollarSign className="w-4 h-4 text-farm-600" />
                    <span>{t('quick_profit')}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100 col-span-2">
                    <Droplets className="w-4 h-4 text-farm-600" />
                    <span>{t('quick_irrigation')}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-slate-100">
              <Link
                to="/dashboard"
                className="w-full py-4 px-6 rounded-2xl bg-farm-600 hover:bg-farm-700 text-white font-extrabold text-sm shadow-lg shadow-farm-600/30 transition-all flex items-center justify-center gap-2 group-hover:gap-3"
              >
                <span>{lang === 'kn' ? 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಪ್ರಾರಂಭಿಸಿ' : 'Open Smart Farming'}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* CARD 2: Pest & Disease Detection (Active AI Diagnostic Tool) */}
          <div className="bg-white rounded-3xl p-8 border-2 border-amber-500/30 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100 rounded-bl-full -z-0 opacity-40 group-hover:scale-110 transition-transform"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-lg shadow-amber-600/30">
                  <Bug className="w-8 h-8" />
                </div>
                <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  {lang === 'kn' ? 'ಸಕ್ರಿಯ AI ಟೂಲ್' : 'ACTIVE AI MODULE'}
                </span>
              </div>

              <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wider block mb-1">
                {lang === 'kn' ? 'ಕಂಪ್ಯೂಟರ್ ವಿಷನ್ ಮತ್ತು ಸಸ್ಯ ರೋಗಶಾಸ್ತ್ರ' : 'COMPUTER VISION & PLANT PATHOLOGY'}
              </span>
              <h2 className="text-2xl font-black text-slate-900 mb-3">
                🦠 {lang === 'kn' ? 'ಕೀಟ ಮತ್ತು ಬೆಳೆ ರೋಗ ಪತ್ತೆ' : 'Crop Pest & Disease AI'}
              </h2>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                {lang === 'kn'
                  ? 'ಬೆಳೆ ಎಲೆಗಳ ಫೋಟೋ ಮೂಲಕ ನೈಜ-ಸಮಯದಲ್ಲಿ ಸಸ್ಯ ರೋಗಗಳು, ಸೋಂಕಿನ ತೀವ್ರತೆ ಮತ್ತು ವೈಜ್ಞಾನಿಕ ಸಾವಯವ ಹಾಗೂ ರಾಸಾಯನಿಕ ಪರಿಹಾರಗಳನ್ನು ಪಡೆಯಿರಿ.'
                  : 'Instant Computer Vision & Multimodal AI pathology diagnosis for crop leaves, determining causal pathogen, infection severity, and precise organic & chemical treatment protocols.'}
              </p>

              {/* Module Feature Tags */}
              <div className="mb-8">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  {lang === 'kn' ? 'ರೋಗ ಪತ್ತೆ ಸೌಲಭ್ಯಗಳು:' : 'Diagnostic Capabilities:'}
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50/60 border border-amber-100">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>{lang === 'kn' ? '38+ ಬೆಳೆ ರೋಗಗಳು' : '38+ Disease Classes'}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50/60 border border-amber-100">
                    <Cpu className="w-4 h-4 text-amber-600" />
                    <span>{lang === 'kn' ? 'ವರ್ಣಪಟಲ ಸ್ಕ್ಯಾನರ್' : 'Spectral Scanner'}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50/60 border border-amber-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{lang === 'kn' ? 'ಸಾವಯವ ಪರಿಹಾರ' : 'Bio Remedies'}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50/60 border border-amber-100">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>{lang === 'kn' ? 'ರಾಸಾಯನಿಕ ಔಷಧ ಪ್ರಮಾಣ' : 'Chemical Dosages'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-slate-100">
              <Link
                to="/pest-detection"
                className="w-full py-4 px-6 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-sm shadow-lg shadow-amber-600/30 transition-all flex items-center justify-center gap-2 group-hover:gap-3"
              >
                <span>{lang === 'kn' ? 'ರೋಗ ಪತ್ತೆ ಪ್ರಾರಂಭಿಸಿ' : 'Launch Disease Diagnosis'}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};
