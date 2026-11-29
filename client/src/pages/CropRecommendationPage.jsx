import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { recommendCrops } from '../services/cropService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  Sprout, Cpu, Sparkles, ArrowRight, CheckCircle2, Sliders, HelpCircle, Loader2,
  MapPin, Database, Globe
} from 'lucide-react';

const KARNATAKA_DISTRICTS = [
  'Chikkaballapura', 'Udupi', 'Kolar', 'Mandya', 'Belagavi', 
  'Shivamogga', 'Dharwad', 'Kalaburagi', 'Bengaluru Rural', 'Bengaluru Urban',
  'Tumakuru', 'Mysuru', 'Hassan', 'Chitradurga', 'Davanagere', 'Kodagu',
  'Dakshina Kannada', 'Uttara Kannada', 'Vijayapura', 'Bagalkot', 'Raichur',
  'Yadgir', 'Ballari', 'Koppal', 'Bidar', 'Gadag', 'Chamarajanagar',
  'Vijayanagara', 'Haveri', 'Chikamagaluru', 'Ramanagara'
];

const normalizeDistrict = (dInput) => {
  if (!dInput) return 'Chikkaballapura';
  const clean = dInput.trim().toLowerCase();
  if (clean.includes('chikkaballapur') || clean.includes('chikballapur') || clean.includes('chickballapur')) {
    return 'Chikkaballapura';
  }
  if (clean.includes('udupi') || clean.includes('udipi')) {
    return 'Udupi';
  }
  const match = KARNATAKA_DISTRICTS.find(d => d.toLowerCase() === clean);
  return match || dInput;
};

const cleanBulletPoints = (rawText) => {
  if (!rawText) return [];
  return rawText
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => {
      return line
        .replace(/^[\*\-\•\d\.\s]+/, '')
        .replace(/\*\*\*/g, '')
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .trim();
    })
    .filter(line => line.length > 0);
};

export const CropRecommendationPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { lang, setLanguage, t, translateCrop, translateDistrict, translateSuitability, translateText } = useLanguage();

  const [inputs, setInputs] = useState(() => ({
    N: searchParams.get('N') ? Number(searchParams.get('N')) : 90,
    P: searchParams.get('P') ? Number(searchParams.get('P')) : 42,
    K: searchParams.get('K') ? Number(searchParams.get('K')) : 45,
    ph: searchParams.get('ph') ? Number(searchParams.get('ph')) : 6.5,
    temperature: searchParams.get('temp') ? Number(searchParams.get('temp')) : 26,
    humidity: searchParams.get('humidity') ? Number(searchParams.get('humidity')) : 65,
    rainfall: searchParams.get('rainfall') ? Number(searchParams.get('rainfall')) : 100,
    district: normalizeDistrict(searchParams.get('district') || profile?.district),
    state: 'Karnataka',
    soilSource: searchParams.get('source') || 'lab_report'
  }));

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const val = e.target.name === 'district' ? normalizeDistrict(e.target.value) : e.target.value;
    setInputs(prev => ({ ...prev, [e.target.name]: val }));
  };

  const executePrediction = async (currentInputs = inputs, targetLang = lang) => {
    setLoading(true);
    setError('');
    try {
      const data = await recommendCrops({ ...currentInputs, lang: targetLang });
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate crop recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleLangChange = (newLang) => {
    setLanguage(newLang);
    executePrediction(inputs, newLang);
  };

  const handlePredict = (e) => {
    if (e) e.preventDefault();
    executePrediction(inputs, lang);
  };

  useEffect(() => {
    const qN = searchParams.get('N');
    const qP = searchParams.get('P');
    const qK = searchParams.get('K');
    const qPh = searchParams.get('ph');
    const qDist = searchParams.get('district');

    if (qN || qP || qK || qPh || qDist) {
      const updated = {
        N: qN ? Number(qN) : inputs.N,
        P: qP ? Number(qP) : inputs.P,
        K: qK ? Number(qK) : inputs.K,
        ph: qPh ? Number(qPh) : inputs.ph,
        temperature: searchParams.get('temp') ? Number(searchParams.get('temp')) : inputs.temperature,
        humidity: searchParams.get('humidity') ? Number(searchParams.get('humidity')) : inputs.humidity,
        rainfall: searchParams.get('rainfall') ? Number(searchParams.get('rainfall')) : inputs.rainfall,
        district: normalizeDistrict(qDist || inputs.district),
        state: 'Karnataka',
        soilSource: searchParams.get('source') || inputs.soilSource
      };
      setInputs(updated);
      executePrediction(updated, lang);
    } else {
      executePrediction(inputs, lang);
    }
  }, [searchParams, lang]);

  const bulletPoints = cleanBulletPoints(results?.xaiSummary);

  return (
    <SmartFarmingLayout>
      <div className="space-y-8">
        
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-farm-100 text-farm-800 text-xs font-bold mb-2 border border-farm-200">
              <Cpu className="w-4 h-4 text-farm-600" />
              <span>Two-Stage AI Crop Intelligence Engine</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('page_title_crop')}</h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {t('page_subtitle_crop')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Switcher Pill */}
            <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
              <Globe className="w-4 h-4 text-farm-600 shrink-0" />
              <select
                value={lang}
                onChange={(e) => handleLangChange(e.target.value)}
                className="text-xs font-bold text-slate-900 bg-transparent outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
              </select>
            </div>

            {/* District Selector Pill */}
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
              <MapPin className="w-4 h-4 text-farm-600 shrink-0" />
              <span className="text-xs font-bold text-slate-500">{t('district_label')}:</span>
              <select
                name="district"
                value={inputs.district}
                onChange={handleInputChange}
                className="text-xs font-bold text-slate-900 bg-transparent outline-none cursor-pointer"
              >
                {KARNATAKA_DISTRICTS.map(d => (
                  <option key={d} value={d}>{translateDistrict(d)}, Karnataka</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Input Parameters Drawer */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-farm-600" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {t('field_parameters')}
              </span>
            </div>

            {/* Data Provenance Badge */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400">{t('data_source_label')}:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                results?.dataProvenance === 'lab_report'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : results?.dataProvenance === 'user_override'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {results?.dataProvenance === 'lab_report' ? t('lab_report_badge') :
                 results?.dataProvenance === 'user_override' ? t('custom_override_badge') : t('estimated_badge')}
              </span>
            </div>
          </div>

          <form onSubmit={handlePredict} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_nitrogen')}</label>
              <input
                type="number"
                name="N"
                value={inputs.N}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_phosphorus')}</label>
              <input
                type="number"
                name="P"
                value={inputs.P}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_potassium')}</label>
              <input
                type="number"
                name="K"
                value={inputs.K}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_ph')}</label>
              <input
                type="number"
                step="0.1"
                name="ph"
                value={inputs.ph}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_temp')}</label>
              <input
                type="number"
                name="temperature"
                value={inputs.temperature}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_humidity')}</label>
              <input
                type="number"
                name="humidity"
                value={inputs.humidity}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_rainfall')}</label>
              <input
                type="number"
                name="rainfall"
                value={inputs.rainfall}
                onChange={handleInputChange}
                className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="col-span-2 sm:col-span-4 lg:col-span-7 pt-2 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{t('btn_recalculate')}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Agronomic Insights Box (Clean Bullet Points) */}
        {bulletPoints.length > 0 && (
          <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl border border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-400">
                {t('insights_header')} ({translateDistrict(inputs.district)})
              </h2>
            </div>
            <div className="space-y-2 pt-1">
              {bulletPoints.map((point, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 text-xs font-medium text-slate-200 leading-relaxed">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                  <span>{translateText(point)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 1: Commonly Grown in Region */}
        {results?.stage1RegionalCandidates && (
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-600" />
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    {t('stage1_title')} ({translateDistrict(results.location?.district || inputs.district)})
                  </h2>
                </div>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  {t('stage1_subtitle')} • Zone: {results.location?.zone || 'Eastern Dry Zone'}
                </p>
              </div>

              <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full border border-indigo-200">
                Govt of Karnataka Ag Statistics
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {results.stage1RegionalCandidates.map((crop) => (
                <div key={crop.crop} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">{crop.category}</span>
                    <h3 className="text-base font-extrabold text-slate-900">{translateCrop(crop.displayName)}</h3>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{crop.description}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-700">
                    <span>{t('regional_area_label')}:</span>
                    <span className="text-indigo-600 font-extrabold">{crop.areaShare}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 2: Recommended for Your Farm */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {t('stage2_title')}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {t('stage2_subtitle')}
              </p>
            </div>

            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
              AGMARKNET APMC Prices Dynamic
            </span>
          </div>

          {loading ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
              <Loader2 className="w-8 h-8 animate-spin text-farm-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600">Running Stage 1 & Stage 2 Recommendation Engine...</p>
            </div>
          ) : results?.recommendations ? (
            <div className="space-y-4">
              {results.recommendations.map((item) => (
                <div
                  key={item.crop}
                  className={`p-6 rounded-3xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                    item.rank === 1
                      ? 'bg-gradient-to-r from-farm-50 via-white to-white border-farm-400 shadow-md ring-2 ring-farm-500/20'
                      : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 ${
                      item.rank === 1 ? 'bg-farm-600 text-white shadow-md shadow-farm-600/30' : 'bg-slate-100 text-slate-700'
                    }`}>
                      #{item.rank}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="text-xl font-extrabold text-slate-900">{translateCrop(item.displayName)}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          item.suitability === 'Highly Recommended'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : item.suitability === 'Suitable'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {translateSuitability(item.suitability)}
                        </span>

                        {item.isRegional && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> {t('grown_in_district')} {translateDistrict(inputs.district)}
                          </span>
                        )}
                      </div>
                      
                      {/* Score Breakdown */}
                      <div className="flex items-center gap-4 text-xs text-slate-500 font-medium mt-2 flex-wrap">
                        <span>{t('compatibility_score')}: <strong className="text-slate-900 font-bold">{item.confidencePercent}%</strong></span>
                        <span>•</span>
                        <span>{t('mandi_price_label')}: <strong className="text-emerald-700 font-extrabold">₹{item.market?.currentPrice} {t('per_quintal')}</strong></span>
                        <span>•</span>
                        <span className="text-slate-400">{item.market?.trend}</span>
                      </div>

                      {/* Agronomic Reasons */}
                      {item.reasons && item.reasons.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.reasons.map((r, i) => (
                            <span key={i} className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200">
                              ✓ {translateText(r)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end lg:self-center">
                    <button
                      onClick={() => navigate(`/crop/explain/1?crop=${item.crop}&N=${inputs.N}&P=${inputs.P}&K=${inputs.K}&ph=${inputs.ph}&rainfall=${inputs.rainfall}&temp=${inputs.temperature}&humidity=${inputs.humidity}&district=${inputs.district}`)}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-4 h-4 text-farm-400" />
                      <span>{t('btn_xai')}</span>
                    </button>

                    <button
                      onClick={() => navigate(`/profit?crop=${item.crop}&district=${inputs.district}`)}
                      className="px-4 py-2.5 rounded-xl bg-farm-100 hover:bg-farm-200 text-farm-900 font-bold text-xs transition-colors flex items-center gap-1.5"
                    >
                      <span>{t('btn_profit')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No predictions available.</p>
          )}
        </div>

      </div>
    </SmartFarmingLayout>
  );
};
