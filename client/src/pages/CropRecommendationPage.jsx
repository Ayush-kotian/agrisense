import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { recommendCrops } from '../services/cropService.js';
import { getWeatherCurrent } from '../services/weatherService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  Sprout, Cpu, Sparkles, ArrowRight, CheckCircle2, Sliders, HelpCircle, Loader2,
  MapPin, Database, Globe, AlertTriangle, Lock, CloudSun
} from 'lucide-react';
import {
  KARNATAKA_DISTRICTS_LIST,
  DISTRICT_DISPLAY_LABELS,
  normalizeSupportedDistrict,
  getRegionalSoilDefaults,
  validateSoilFieldForRegion,
  validateWeatherAgainstRegionApi
} from '../utils/regionalSoilValidation.js';

const normalizeDistrict = (dInput) => normalizeSupportedDistrict(dInput);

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

  const initialDistrict = normalizeDistrict(searchParams.get('district') || profile?.district);
  const isLockedFromReport = Boolean(searchParams.get('soilReportId') || searchParams.get('locked') === '1');

  const [inputs, setInputs] = useState(() => {
    const reg = getRegionalSoilDefaults(initialDistrict);
    return {
      N: searchParams.get('N') ? Number(searchParams.get('N')) : reg.nitrogen,
      P: searchParams.get('P') ? Number(searchParams.get('P')) : reg.phosphorus,
      K: searchParams.get('K') ? Number(searchParams.get('K')) : reg.potassium,
      ph: searchParams.get('ph') ? Number(searchParams.get('ph')) : reg.ph,
      temperature: searchParams.get('temp') !== null ? Number(searchParams.get('temp')) : '',
      humidity: searchParams.get('humidity') !== null ? Number(searchParams.get('humidity')) : '',
      rainfall: searchParams.get('rainfall') !== null ? Number(searchParams.get('rainfall')) : '',
      district: initialDistrict,
      state: 'Karnataka',
      soilSource: searchParams.get('source') || 'location_estimated'
    };
  });

  const [liveWeather, setLiveWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const autoSubmittedRef = useRef(false);

  // Fetch live Weather API for the selected district whenever pre-submit district changes
  useEffect(() => {
    let active = true;
    const loadDistrictWeather = async () => {
      setWeatherLoading(true);
      try {
        const w = await getWeatherCurrent(inputs.district, 'Karnataka');
        if (!active) return;
        setLiveWeather(w);
        setInputs(prev => ({
          ...prev,
          temperature: searchParams.get('temp') !== null && !hasSubmitted ? Number(searchParams.get('temp')) : (hasSubmitted ? prev.temperature : w.temperature),
          humidity: searchParams.get('humidity') !== null && !hasSubmitted ? Number(searchParams.get('humidity')) : (hasSubmitted ? prev.humidity : w.humidity),
          rainfall: searchParams.get('rainfall') !== null && !hasSubmitted ? Number(searchParams.get('rainfall')) : (hasSubmitted ? prev.rainfall : w.rainfall)
        }));
      } catch (err) {
        if (!active) return;
        setLiveWeather(null);
        if (!hasSubmitted) {
          setError(err.response?.data?.message || `Unable to fetch live Weather API data for ${inputs.district}.`);
        }
      } finally {
        if (active) setWeatherLoading(false);
      }
    };

    if (!hasSubmitted) {
      loadDistrictWeather();
    }
    return () => { active = false; };
  }, [inputs.district]);

  // If navigated directly from Soil Report Verification ("Confirm & Predict Crops"), run once and lock
  useEffect(() => {
    if (isLockedFromReport && !autoSubmittedRef.current && !weatherLoading) {
      autoSubmittedRef.current = true;
      executePrediction(inputs, lang);
    }
  }, [isLockedFromReport, weatherLoading]);

  const handleInputChange = (e) => {
    if (hasSubmitted) return; // Values locked after submission
    const { name, value } = e.target;
    setError('');
    if (name === 'district') {
      const nextDist = normalizeDistrict(value);
      const nextReg = getRegionalSoilDefaults(nextDist);
      setInputs(prev => ({
        ...prev,
        district: nextDist,
        N: prev.soilSource === 'lab_report' ? prev.N : nextReg.nitrogen,
        P: prev.soilSource === 'lab_report' ? prev.P : nextReg.phosphorus,
        K: prev.soilSource === 'lab_report' ? prev.K : nextReg.potassium,
        ph: prev.soilSource === 'lab_report' ? prev.ph : nextReg.ph
      }));
    } else {
      setInputs(prev => ({ ...prev, [name]: value }));
    }
  };

  const soilFieldErrors = {
    N: validateSoilFieldForRegion('N', inputs.N, inputs.district, lang),
    P: validateSoilFieldForRegion('P', inputs.P, inputs.district, lang),
    K: validateSoilFieldForRegion('K', inputs.K, inputs.district, lang),
    ph: validateSoilFieldForRegion('ph', inputs.ph, inputs.district, lang)
  };

  const weatherFieldErrors = validateWeatherAgainstRegionApi(
    { temperature: inputs.temperature, humidity: inputs.humidity, rainfall: inputs.rainfall },
    liveWeather,
    inputs.district,
    lang
  );

  const firstSoilError = Object.values(soilFieldErrors).find(Boolean) || '';
  const firstWeatherError = Object.values(weatherFieldErrors).find(Boolean) || '';
  const liveValidationError = firstSoilError || firstWeatherError;

  const executePrediction = async (currentInputs = inputs, targetLang = lang) => {
    const regDefaults = getRegionalSoilDefaults(currentInputs.district);
    const preparedInputs = { ...currentInputs };

    if (preparedInputs.N === '' || preparedInputs.N === null || preparedInputs.N === undefined) {
      preparedInputs.N = regDefaults.nitrogen;
      preparedInputs.soilSource = 'location_estimated';
    }
    if (preparedInputs.P === '' || preparedInputs.P === null || preparedInputs.P === undefined) {
      preparedInputs.P = regDefaults.phosphorus;
      preparedInputs.soilSource = 'location_estimated';
    }
    if (preparedInputs.K === '' || preparedInputs.K === null || preparedInputs.K === undefined) {
      preparedInputs.K = regDefaults.potassium;
      preparedInputs.soilSource = 'location_estimated';
    }
    if (preparedInputs.ph === '' || preparedInputs.ph === null || preparedInputs.ph === undefined) {
      preparedInputs.ph = regDefaults.ph;
      preparedInputs.soilSource = 'location_estimated';
    }

    if ((preparedInputs.temperature === '' || preparedInputs.temperature === null) && liveWeather) {
      preparedInputs.temperature = liveWeather.temperature;
    }
    if ((preparedInputs.humidity === '' || preparedInputs.humidity === null) && liveWeather) {
      preparedInputs.humidity = liveWeather.humidity;
    }
    if ((preparedInputs.rainfall === '' || preparedInputs.rainfall === null) && liveWeather) {
      preparedInputs.rainfall = liveWeather.rainfall;
    }

    const soilErr = ['N', 'P', 'K', 'ph']
      .map(k => validateSoilFieldForRegion(k, preparedInputs[k], preparedInputs.district, targetLang))
      .find(Boolean);

    if (soilErr) {
      setError(soilErr);
      return;
    }

    const wErrs = validateWeatherAgainstRegionApi(
      { temperature: preparedInputs.temperature, humidity: preparedInputs.humidity, rainfall: preparedInputs.rainfall },
      liveWeather,
      preparedInputs.district,
      targetLang
    );
    const firstWErr = Object.values(wErrs).find(Boolean);
    if (firstWErr) {
      setError(firstWErr);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await recommendCrops({ ...preparedInputs, lang: targetLang });
      setInputs({
        ...preparedInputs,
        temperature: data.inputs?.temperature ?? preparedInputs.temperature,
        humidity: data.inputs?.humidity ?? preparedInputs.humidity,
        rainfall: data.inputs?.rainfall ?? preparedInputs.rainfall
      });
      setResults(data);
      setHasSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate crop recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleLangChange = (newLang) => {
    setLanguage(newLang);
    if (hasSubmitted) {
      executePrediction(inputs, newLang);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (hasSubmitted) return;
    executePrediction(inputs, lang);
  };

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

            {/* District Display / Selector (Locked once submitted) */}
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
              <MapPin className="w-4 h-4 text-farm-600 shrink-0" />
              <span className="text-xs font-bold text-slate-500">{t('district_label')}:</span>
              {hasSubmitted ? (
                <span className="text-xs font-bold text-slate-900">
                  {translateDistrict(inputs.district)}, Karnataka
                </span>
              ) : (
                <select
                  name="district"
                  value={inputs.district}
                  onChange={handleInputChange}
                  className="text-xs font-bold text-slate-900 bg-transparent outline-none cursor-pointer"
                >
                  {KARNATAKA_DISTRICTS_LIST.map(d => (
                    <option key={d} value={d}>
                      {lang === 'kn' ? translateDistrict(d) : (DISTRICT_DISPLAY_LABELS[d] || d)}, Karnataka
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Input Form BEFORE Submission OR Read-Only Locked Summary AFTER Submission */}
        {!hasSubmitted ? (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-farm-600" />
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {t('field_parameters')}
                </span>
              </div>

              {liveWeather && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[11px] font-bold">
                  <CloudSun className="w-3.5 h-3.5 text-blue-600" />
                  <span>
                    {lang === 'kn'
                      ? `${translateDistrict(inputs.district)} ನೈಜ ಹವಾಮಾನ: ${liveWeather.temperature}°C, ${liveWeather.humidity}%, ${liveWeather.rainfall} mm`
                      : `Live ${inputs.district} Weather: ${liveWeather.temperature}°C • ${liveWeather.humidity}% • ${liveWeather.rainfall} mm`}
                  </span>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_nitrogen')}</label>
                <input
                  type="number"
                  name="N"
                  value={inputs.N}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border rounded-xl ${soilFieldErrors.N ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_phosphorus')}</label>
                <input
                  type="number"
                  name="P"
                  value={inputs.P}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border rounded-xl ${soilFieldErrors.P ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_potassium')}</label>
                <input
                  type="number"
                  name="K"
                  value={inputs.K}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border rounded-xl ${soilFieldErrors.K ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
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
                  className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border rounded-xl ${soilFieldErrors.ph ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_temp')}</label>
                <input
                  type="number"
                  step="0.1"
                  name="temperature"
                  value={inputs.temperature}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border rounded-xl ${weatherFieldErrors.temperature ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_humidity')}</label>
                <input
                  type="number"
                  name="humidity"
                  value={inputs.humidity}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border rounded-xl ${weatherFieldErrors.humidity ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('label_rainfall')}</label>
                <input
                  type="number"
                  step="0.1"
                  name="rainfall"
                  value={inputs.rainfall}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border rounded-xl ${weatherFieldErrors.rainfall ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
                />
              </div>

              <div className="col-span-2 sm:col-span-4 lg:col-span-7 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {(liveValidationError || error) ? (
                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{liveValidationError || error}</span>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400 font-medium">
                    {lang === 'kn'
                      ? `${translateDistrict(inputs.district)} pH ವ್ಯಾಪ್ತಿ: ${getRegionalSoilDefaults(inputs.district).ranges.ph.min} – ${getRegionalSoilDefaults(inputs.district).ranges.ph.max} • ಹವಾಮಾನವು ನೈಜ API ನಿಂದ ಪಡೆಯಲಾಗಿದೆ`
                      : `${inputs.district} pH limit: ${getRegionalSoilDefaults(inputs.district).ranges.ph.min} – ${getRegionalSoilDefaults(inputs.district).ranges.ph.max} • Live regional weather applied`}
                  </span>
                )}

                <button
                  type="submit"
                  disabled={loading || weatherLoading || Boolean(liveValidationError)}
                  className="px-6 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 shrink-0 self-end sm:self-auto"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{lang === 'kn' ? 'ಸಲ್ಲಿಸಿ & ಬೆಳೆ ಶಿಫಾರಸು ಪಡೆಯಿರಿ' : 'Submit & Get Crop Recommendations'}</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Locked Read-Only Field & Weather Summary After Submission */
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  {lang === 'kn' ? 'ದೃಢೀಕೃತ ಜಮೀನು ಮತ್ತು ನೈಜ ಹವಾಮಾನ ಸಾರಾಂಶ' : 'Confirmed Field & Live Weather Parameters'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400">{t('data_source_label')}:</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  results?.dataProvenance === 'lab_report'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {results?.dataProvenance === 'lab_report' ? t('lab_report_badge') : t('estimated_badge')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                { label: t('label_nitrogen'), value: `${results?.inputs?.N ?? inputs.N} kg/ha` },
                { label: t('label_phosphorus'), value: `${results?.inputs?.P ?? inputs.P} kg/ha` },
                { label: t('label_potassium'), value: `${results?.inputs?.K ?? inputs.K} kg/ha` },
                { label: t('label_ph'), value: `${results?.inputs?.ph ?? inputs.ph}` },
                { label: t('label_temp'), value: `${results?.inputs?.temperature ?? inputs.temperature}°C` },
                { label: t('label_humidity'), value: `${results?.inputs?.humidity ?? inputs.humidity}%` },
                { label: t('label_rainfall'), value: `${results?.inputs?.rainfall ?? inputs.rainfall} mm` }
              ].map((stat, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">{stat.label}</span>
                  <span className="text-sm font-black text-slate-900 mt-0.5 block">{stat.value}</span>
                </div>
              ))}
            </div>

            {results?.weather?.source && (
              <div className="flex items-center gap-2 text-[11px] font-semibold text-blue-700">
                <CloudSun className="w-3.5 h-3.5" />
                <span>{results.weather.source}</span>
              </div>
            )}
          </div>
        )}

        {/* Standalone Error Banner if locked submission hit an invalid regional weather/soil value */}
        {error && hasSubmitted && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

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
        {(loading || results?.recommendations) && (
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
        )}

      </div>
    </SmartFarmingLayout>
  );
};
