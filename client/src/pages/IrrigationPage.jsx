import React, { useState, useEffect } from 'react';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getIrrigationAdvice } from '../services/irrigationService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { Droplets, MapPin, Loader2, Sparkles, AlertCircle, Info, Calendar, Clock } from 'lucide-react';

const KARNATAKA_DISTRICTS = [
  'Chikkaballapura', 'Udupi', 'Kolar', 'Mandya', 'Belagavi', 
  'Shivamogga', 'Dharwad', 'Kalaburagi', 'Bengaluru Rural', 'Bengaluru Urban',
  'Tumakuru', 'Mysuru', 'Hassan', 'Chitradurga', 'Davanagere', 'Kodagu',
  'Dakshina Kannada', 'Uttara Kannada', 'Vijayapura', 'Bagalkot', 'Raichur'
];

export const IrrigationPage = () => {
  const { profile } = useAuth();
  const { lang, t, translateDistrict, translateCrop } = useLanguage();
  const [district, setDistrict] = useState(profile?.district || 'Chikkaballapura');
  const [crop, setCrop] = useState('ragi');
  const [irrigationData, setIrrigationData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchIrrigation = async () => {
    setLoading(true);
    try {
      const res = await getIrrigationAdvice(crop, { ph: 6.5, N: 90 }, district, 'Karnataka');
      if (res && res.irrigation) {
        setIrrigationData(res.irrigation);
        
        if (res.irrigation.regionalCrops && res.irrigation.regionalCrops.length > 0) {
          const exists = res.irrigation.regionalCrops.some(c => c.crop.toLowerCase() === crop.toLowerCase());
          if (!exists) {
            setCrop(res.irrigation.regionalCrops[0].crop);
          }
        }
      }
    } catch (err) {
      console.error('[Irrigation Error]', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIrrigation();
  }, [crop, district]);

  return (
    <SmartFarmingLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-xs font-bold mb-2 border border-cyan-200">
              <Droplets className="w-4 h-4 text-cyan-600" />
              <span>{lang === 'kn' ? 'ಜಿಲ್ಲಾ ಮತ್ತು ಬೆಳೆ ನೀರಿನ ಅಗತ್ಯತೆ ಎಂಜಿನ್' : 'District & Crop Water Requirement Engine'}</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('irrigation_title')}</h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {lang === 'kn'
                ? `${translateDistrict(district)} ಜಿಲ್ಲೆಯ ಹವಾಮಾನ ಮತ್ತು ಬೆಳೆಯ ಆಧಾರದ ಮೇಲೆ ನೀರಾವರಿ ಸಲಹೆಗಳು`
                : `Calculates crop-specific watering schedules using evapotranspiration, district weather, and soil profile`}
            </p>
          </div>

          {/* District Selector Pill */}
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
            <MapPin className="w-4 h-4 text-cyan-600 shrink-0" />
            <span className="text-xs font-bold text-slate-500">{t('district_label')}:</span>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="text-xs font-bold text-slate-900 bg-transparent outline-none cursor-pointer"
            >
              {KARNATAKA_DISTRICTS.map(d => (
                <option key={d} value={d}>
                  {translateDistrict(d)}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : 'Karnataka'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Regional Crop Dropdown Selector */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-cyan-600" />
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                {lang === 'kn' ? 'ಪ್ರಾದೇಶಿಕ ಬೆಳೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ:' : 'Select Regionally Relevant Crop:'}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {lang === 'kn' ? `${translateDistrict(district)} ಕೃಷಿಗೆ ಅನುಗುಣವಾಗಿದೆ` : `Dynamically fetched for ${district} regional agriculture`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600">{lang === 'kn' ? 'ಬೆಳೆ:' : 'Crop:'}</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="px-4 py-2 text-xs font-bold text-slate-900 bg-slate-100 rounded-xl border border-slate-300 focus:outline-none capitalize cursor-pointer"
            >
              {irrigationData?.regionalCrops?.map((c) => (
                <option key={c.crop} value={c.crop}>
                  {translateCrop(c.displayName || c.crop)} ({c.category})
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">
              {lang === 'kn' ? `${translateCrop(crop)} ಬೆಳೆಗೆ ನೀರಾವರಿ ಅಗತ್ಯತೆ ಲೆಕ್ಕಾಚಾರ ಮಾಡಲಾಗುತ್ತಿದೆ...` : `Calculating water requirement for ${crop} in ${district}...`}
            </p>
          </div>
        ) : irrigationData ? (
          <div className="space-y-6">
            
            {/* Recommendation Hero Card */}
            <div className="bg-gradient-to-br from-cyan-900 via-slate-900 to-slate-950 p-8 rounded-3xl text-white shadow-xl">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block mb-1">
                    {lang === 'kn' ? `ನೀರಿನ ಅಗತ್ಯತೆ ಮಟ್ಟ (${translateDistrict(district)})` : `Water Demand Level (${district})`}
                  </span>
                  <h2 className="text-3xl font-black text-white capitalize">{irrigationData.waterRequirement}</h2>
                  <p className="text-xs text-cyan-200 font-medium mt-1">
                    {lang === 'kn' ? 'ಆಯ್ಕೆ ಮಾಡಿದ ಬೆಳೆ:' : 'Target Crop:'} <strong className="text-white font-extrabold">{translateCrop(irrigationData.cropDisplayName)}</strong>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 flex items-center justify-center">
                  <Droplets className="w-7 h-7" />
                </div>
              </div>

              <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 space-y-2 mb-6">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                  {lang === 'kn' ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಕ್ರಮ:' : 'Recommended Action:'}
                </span>
                <p className="text-base font-bold text-white">
                  {irrigationData.recommendation}
                </p>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {lang === 'kn' ? 'ಕೃಷಿ ವಿವರಣೆ:' : 'Agronomic Rationale:'}
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  {irrigationData.reasoning}
                </p>
              </div>
            </div>

            {/* Context Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {lang === 'kn' ? 'ಮಳೆ ಪ್ರಮಾಣ' : 'Rainfall'}
                </span>
                <span className="text-xl font-black text-slate-900">{irrigationData.context?.rainfall || 100} mm</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {lang === 'kn' ? 'ತಾಪಮಾನ' : 'Temperature'}
                </span>
                <span className="text-xl font-black text-slate-900">{irrigationData.context?.temperature || 25}°C</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {lang === 'kn' ? 'ಆರ್ದ್ರತೆ' : 'Humidity'}
                </span>
                <span className="text-xl font-black text-slate-900">{irrigationData.context?.humidity || 65}%</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {lang === 'kn' ? 'ಮಣ್ಣಿನ pH' : 'Soil pH'}
                </span>
                <span className="text-xl font-black text-slate-900">{irrigationData.context?.ph || 6.5}</span>
              </div>
            </div>

          </div>
        ) : null}

      </div>
    </SmartFarmingLayout>
  );
};
