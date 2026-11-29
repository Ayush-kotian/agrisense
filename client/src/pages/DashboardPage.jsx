import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { getWeatherCurrent } from '../services/weatherService.js';
import { getHistoryList } from '../services/analysisService.js';
import { getLatestSoilReport } from '../services/soilService.js';
import { getDistricts } from '../services/locationService.js';
import { updateProfile } from '../services/authService.js';
import { recommendCrops } from '../services/cropService.js';
import {
  FileText, Sprout, CloudSun, TrendingUp, DollarSign, Droplets,
  History, ArrowRight, Upload, Sparkles, MapPin, CheckCircle2, Clock,
  Palette, Edit3, ShieldAlert, X, Bug
} from 'lucide-react';

export const DashboardPage = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { lang, t, translateDistrict, translateCrop, translateSoilType, translateSoilColor, translateSuitability, translateName } = useLanguage();
  const navigate = useNavigate();

  const [districtsList, setDistrictsList] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('Chikkaballapura');
  const [selectedState, setSelectedState] = useState('Karnataka');

  const [weather, setWeather] = useState(null);
  const [soilData, setSoilData] = useState(null);
  const [recentHistory, setRecentHistory] = useState([]);
  const [topCrop, setTopCrop] = useState(null);
  const [loading, setLoading] = useState(true);

  // Soil Color Modal State
  const [colorModalOpen, setColorModalOpen] = useState(false);
  const [customColor, setCustomColor] = useState('');
  const [updatingColor, setUpdatingColor] = useState(false);

  useEffect(() => {
    const initDashboard = async () => {
      setLoading(true);
      try {
        // 1. Fetch Karnataka Districts list
        const dRes = await getDistricts();
        setDistrictsList(dRes.districts || []);

        // 2. Determine initial location
        const currDistrict = profile?.district || 'Chikkaballapura';
        const currState = profile?.state || 'Karnataka';
        setSelectedDistrict(currDistrict);
        setSelectedState(currState);

        // 3. Fetch user's latest soil data
        const soilRes = await getLatestSoilReport();
        setSoilData(soilRes);

        // 4. Fetch location weather
        const wData = await getWeatherCurrent(currDistrict, currState);
        setWeather(wData);

        // 5. Fetch user's history
        const hData = await getHistoryList();
        setRecentHistory(hData.slice(0, 3));

        // 6. Fetch ML crop recommendation
        const activeN = soilRes.hasLabReport && soilRes.report?.parameters?.nitrogen?.normalizedValue
          ? soilRes.report.parameters.nitrogen.normalizedValue
          : soilRes.locationSoilEstimate?.nitrogen?.value || 210;

        const activeP = soilRes.hasLabReport && soilRes.report?.parameters?.phosphorus?.normalizedValue
          ? soilRes.report.parameters.phosphorus.normalizedValue
          : soilRes.locationSoilEstimate?.phosphorus?.value || 32;

        const activeK = soilRes.hasLabReport && soilRes.report?.parameters?.potassium?.normalizedValue
          ? soilRes.report.parameters.potassium.normalizedValue
          : soilRes.locationSoilEstimate?.potassium?.value || 240;

        const activePh = soilRes.hasLabReport && soilRes.report?.parameters?.ph?.normalizedValue
          ? soilRes.report.parameters.ph.normalizedValue
          : soilRes.locationSoilEstimate?.ph?.value || 6.5;

        const cropRes = await recommendCrops({
          N: activeN,
          P: activeP,
          K: activeK,
          ph: activePh,
          district: currDistrict,
          state: currState,
          temperature: wData.temperature,
          humidity: wData.humidity,
          rainfall: wData.rainfall
        });

        if (cropRes?.recommendations && cropRes.recommendations.length > 0) {
          setTopCrop(cropRes.recommendations[0]);
        }
      } catch (err) {
        console.error('[Dashboard Init Error]', err);
      } finally {
        setLoading(false);
      }
    };

    initDashboard();
  }, [profile]);

  const handleLocationChange = async (e) => {
    const newDistrict = e.target.value;
    setSelectedDistrict(newDistrict);
    setLoading(true);

    try {
      await updateProfile({ district: newDistrict, state: 'Karnataka' });
      await refreshProfile();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSoilColorChange = async (colorValue) => {
    setUpdatingColor(true);
    try {
      await updateProfile({
        soilColor: colorValue,
        soilColorSource: 'user_override'
      });
      await refreshProfile();
      setColorModalOpen(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update soil color.');
    } finally {
      setUpdatingColor(false);
    }
  };

  const isLabReport = soilData?.hasLabReport && soilData?.report?.isConfirmed;

  const currentSoilType = isLabReport
    ? 'Soil Laboratory Specified'
    : (profile?.soilType || soilData?.locationSoilEstimate?.soilType?.value || 'Red Loamy & Sandy Clay Soil');

  const currentSoilTypeSource = isLabReport
    ? 'lab_report'
    : (profile?.soilTypeSource || 'location_estimated');

  const currentSoilColor = profile?.soilColor || soilData?.locationSoilEstimate?.soilColor?.value || 'Reddish Brown';
  const currentSoilColorSource = profile?.soilColorSource || 'location_estimated';

  const nValue = isLabReport && soilData.report.parameters?.nitrogen?.normalizedValue
    ? soilData.report.parameters.nitrogen.normalizedValue
    : soilData?.locationSoilEstimate?.nitrogen?.value || 210;

  const pValue = isLabReport && soilData.report.parameters?.phosphorus?.normalizedValue
    ? soilData.report.parameters.phosphorus.normalizedValue
    : soilData?.locationSoilEstimate?.phosphorus?.value || 32;

  const kValue = isLabReport && soilData.report.parameters?.potassium?.normalizedValue
    ? soilData.report.parameters.potassium.normalizedValue
    : soilData?.locationSoilEstimate?.potassium?.value || 240;

  const phValue = isLabReport && soilData.report.parameters?.ph?.normalizedValue
    ? soilData.report.parameters.ph.normalizedValue
    : soilData?.locationSoilEstimate?.ph?.value || 6.5;

  return (
    <SmartFarmingLayout>
      <div className="space-y-8">
        
        {/* Welcome & Location Bar */}
        <div className="bg-gradient-to-r from-farm-900 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-farm-600/60 border border-farm-400/30 text-farm-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-farm-400" />
                  <span>{t('district_selector')}</span>
                </span>
                
                {/* District Selector Dropdown with Kannada Labels */}
                <select
                  value={selectedDistrict}
                  onChange={handleLocationChange}
                  className="bg-slate-800 text-white font-extrabold text-xs px-3 py-1 rounded-xl border border-slate-700 focus:ring-2 focus:ring-farm-500 focus:outline-hidden"
                >
                  {districtsList.map(d => (
                    <option key={d.district} value={d.district}>
                      {translateDistrict(d.district)}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : d.state}
                    </option>
                  ))}
                </select>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t('welcome_back')} {translateName(user?.name || 'Ram')}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl font-medium">
                {t('dashboard_subtitle')} <strong className="text-farm-300 font-bold">{translateDistrict(selectedDistrict)}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : 'Karnataka'}</strong>.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/soil"
                className="px-5 py-3 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all shrink-0"
              >
                <Upload className="w-4 h-4" />
                <span>{t('upload_soil_btn')}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div>
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{t('quick_actions')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { name: t('quick_soil'), path: '/soil', icon: FileText, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
              { name: t('quick_crop'), path: `/crop?N=${nValue}&P=${pValue}&K=${kValue}&ph=${phValue}`, icon: Sprout, color: 'text-farm-600 bg-farm-50 border-farm-100' },
              { name: t('nav_disease'), path: '/pest-detection', icon: Bug, color: 'text-amber-600 bg-amber-50 border-amber-100' },
              { name: t('quick_market'), path: '/market', icon: TrendingUp, color: 'text-blue-600 bg-blue-50 border-blue-100' },
              { name: t('quick_profit'), path: '/profit', icon: DollarSign, color: 'text-purple-600 bg-purple-50 border-purple-100' },
              { name: t('quick_irrigation'), path: '/irrigation', icon: Droplets, color: 'text-cyan-600 bg-cyan-50 border-cyan-100' },
              { name: t('quick_history'), path: '/history', icon: History, color: 'text-slate-600 bg-slate-50 border-slate-100' }
            ].map((action, i) => {
              const Icon = action.icon;
              return (
                <Link
                  key={i}
                  to={action.path}
                  className="bg-white p-4 rounded-2xl border border-slate-200/80 hover:shadow-md transition-all flex flex-col items-center text-center group"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 border ${action.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 leading-tight">{action.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* LOCATION-BASED SOIL PROFILE SECTION */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-earth-700">{t('soil_profile_header')}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  isLabReport ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                }`}>
                  {isLabReport ? t('measured_lab') : t('estimated_location')}
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-900">
                {t('soil_profile_for')} {translateDistrict(selectedDistrict)}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : 'Karnataka'}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setColorModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-earth-100 hover:bg-earth-200 text-earth-900 font-bold text-xs border border-earth-300 transition-colors flex items-center gap-1.5"
              >
                <Palette className="w-4 h-4 text-earth-700" />
                <span>{t('change_soil_color')}</span>
              </button>

              <Link
                to="/soil"
                className="px-4 py-2 rounded-xl bg-farm-50 hover:bg-farm-100 text-farm-900 font-bold text-xs border border-farm-200 transition-colors flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4 text-farm-600" />
                <span>{t('upload_soil_btn')}</span>
              </Link>
            </div>
          </div>

          {/* Soil Details Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Soil Type */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{t('soil_type')}</span>
              <p className="text-sm font-extrabold text-slate-900 mb-1">{translateSoilType(currentSoilType)}</p>
              <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                currentSoilTypeSource === 'user_override' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-700'
              }`}>
                {t('source_label')} {currentSoilTypeSource === 'user_override' ? t('user_selected') : (isLabReport ? t('lab_report') : t('location_estimate'))}
              </span>
            </div>

            {/* Soil Color */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{t('soil_color')}</span>
              <p className="text-sm font-extrabold text-slate-900 mb-1 flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full inline-block border border-slate-400" style={{
                  backgroundColor: currentSoilColor.toLowerCase().includes('red') ? '#b91c1c' :
                                   currentSoilColor.toLowerCase().includes('black') ? '#1e293b' :
                                   currentSoilColor.toLowerCase().includes('yellow') ? '#d97706' : '#78350f'
                }}></span>
                <span>{translateSoilColor(currentSoilColor)}</span>
              </p>
              <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                currentSoilColorSource === 'user_override' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-900'
              }`}>
                {t('source_label')} {currentSoilColorSource === 'user_override' ? t('user_selected') : t('location_estimate')}
              </span>
            </div>

            {/* Data Source Badge */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{t('geospatial_dataset')}</span>
              <p className="text-xs font-bold text-slate-800 mb-1">NBSS&LUP Karnataka Soil Survey</p>
              <span className="text-[10px] text-slate-500 font-medium">
                {lang === 'kn' ? 'ಜಿಲ್ಲಾ ವ್ಯಾಪ್ತಿ:' : 'District Resolution:'} {translateDistrict(selectedDistrict)}
              </span>
            </div>

          </div>

          {/* Nutrient Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">{t('label_nitrogen')}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-xs ${isLabReport ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                  {isLabReport ? t('lab_report') : t('location_estimate')}
                </span>
              </div>
              <span className="text-base font-black text-slate-900">{nValue} kg/ha</span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">{t('label_phosphorus')}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-xs ${isLabReport ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                  {isLabReport ? t('lab_report') : t('location_estimate')}
                </span>
              </div>
              <span className="text-base font-black text-slate-900">{pValue} kg/ha</span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">{t('label_potassium')}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-xs ${isLabReport ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                  {isLabReport ? t('lab_report') : t('location_estimate')}
                </span>
              </div>
              <span className="text-base font-black text-slate-900">{kValue} kg/ha</span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase">{t('label_ph')}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-xs ${isLabReport ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                  {isLabReport ? t('lab_report') : t('location_estimate')}
                </span>
              </div>
              <span className="text-base font-black text-slate-900">{phValue}</span>
            </div>
          </div>
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Weather Widget */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('live_weather')}</span>
                <CloudSun className="w-6 h-6 text-amber-500" />
              </div>

              {weather ? (
                <div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-extrabold text-slate-900">{weather.temperature}°C</span>
                    <span className="text-xs font-bold text-slate-500">{weather.condition}</span>
                  </div>
                  
                  {weather.isMock && (
                    <span className="inline-block px-2 py-0.5 rounded-xs bg-amber-100 text-amber-800 text-[10px] font-bold mb-3">
                      {weather.dataSourceLabel}
                    </span>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600 pt-3 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">{lang === 'kn' ? 'ಆರ್ದ್ರತೆ' : 'Humidity'}</span>
                      <span>{weather.humidity}%</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{lang === 'kn' ? 'ಮಳೆ ಪ್ರಮಾಣ' : 'Rainfall'}</span>
                      <span>{weather.rainfall} mm</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">{lang === 'kn' ? 'ಹವಾಮಾನ ವಿವರ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Loading location weather...'}</p>
              )}
            </div>

            <Link to="/weather" className="text-xs font-bold text-farm-700 hover:underline flex items-center gap-1 pt-4">
              <span>{t('view_7day_forecast')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Quick ML Crop Recommendation Widget */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between md:col-span-2">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {t('top_ml_recommendation')} ({translateDistrict(selectedDistrict)})
                </span>
                <Sprout className="w-6 h-6 text-farm-600" />
              </div>

              {topCrop ? (
                <div className="p-5 rounded-2xl bg-farm-50 border border-farm-200 text-farm-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-farm-700 block mb-1">
                      {t('agronomic_fit')}: {translateSuitability(topCrop.suitability)} ({topCrop.confidencePercent || (topCrop.score * 100).toFixed(1)}%)
                    </span>
                    <h4 className="text-2xl font-black text-farm-950 capitalize mb-1">{translateCrop(topCrop.crop)}</h4>
                    <p className="text-xs text-farm-800 leading-snug">
                      {lang === 'kn'
                        ? `${translateDistrict(selectedDistrict)} ಹವಾಮಾನಕ್ಕೆ ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ (ಮಳೆ: ${weather?.rainfall || 100}mm, ತಾಪಮಾನ: ${weather?.temperature || 25}°C) ಹಾಗೂ ಮಣ್ಣಿನ ಸಾರಜನಕ ಹೊಂದಾಣಿಕೆ ಉತ್ತಮವಾಗಿದೆ.`
                        : `Optimal fit for ${selectedDistrict}'s climate (Rainfall: ${weather?.rainfall || 100}mm, Temp: ${weather?.temperature || 25}°C) and soil nutrients.`}
                    </p>
                  </div>

                  <Link
                    to={`/crop?N=${nValue}&P=${pValue}&K=${kValue}&ph=${phValue}&district=${selectedDistrict}`}
                    className="px-5 py-3 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-md shrink-0 text-center"
                  >
                    {t('view_all_ranked')}
                  </Link>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  {lang === 'kn' ? `${translateDistrict(selectedDistrict)} ಜಿಲ್ಲೆಗೆ ML ಶಿಫಾರಸು ಸಿದ್ಧಗೊಳ್ಳುತ್ತಿದೆ...` : `Generating ML predictions for ${selectedDistrict}...`}
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Recent Analysis Sessions */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">{t('saved_analysis_sessions')}</h3>
              <p className="text-xs text-slate-500">{t('user_isolated_history')}</p>
            </div>
            <Link to="/history" className="text-xs font-bold text-farm-700 hover:underline flex items-center gap-1">
              <span>{t('view_all_history')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {recentHistory.length > 0 ? (
            <div className="space-y-3">
              {recentHistory.map((item) => (
                <div key={item._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-farm-700 font-semibold capitalize">
                        {t('top_crop')} {translateCrop(item.recommendations?.[0]?.crop || 'Maize')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {t('location')} {translateDistrict(item.location?.district || selectedDistrict)}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : (item.location?.state || selectedState)} | N: {item.soilData?.N || nValue} kg/ha
                    </p>
                  </div>
                  <Link
                    to={`/history/${item._id}`}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors shrink-0 text-center"
                  >
                    {t('view_report')}
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-medium">
                {lang === 'kn' ? 'ಇನ್ನೂ ಯಾವುದೇ ಉಳಿಸಿದ ವಿಶ್ಲೇಷಣೆ ವರದಿಗಳಿಲ್ಲ.' : 'No previous analysis sessions saved yet for this account.'}
              </p>
              <Link to="/soil" className="text-xs font-bold text-farm-600 hover:underline mt-1 inline-block">
                {lang === 'kn' ? 'ಮೊದಲ ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ವರದಿ ವಿಶ್ಲೇಷಿಸಿ →' : 'Start your first soil report analysis →'}
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* CHANGE SOIL COLOR MODAL */}
      {colorModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-earth-700" />
                <h3 className="text-lg font-bold text-slate-900">{t('change_soil_color')}</h3>
              </div>
              <button onClick={() => setColorModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {lang === 'kn'
                ? `${translateDistrict(selectedDistrict)} ಗೆ ಮಣ್ಣಿನ ಬಣ್ಣ ${translateSoilColor(currentSoilColor)} ಆಗಿದೆ. ಅಗತ್ಯವಿದ್ದರೆ ಬದಲಾಯಿಸಬಹುದು.`
                : `Location estimate for ${selectedDistrict} is currently ${currentSoilColor}. You can manually override the soil color for your farm field.`}
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {['Red', 'Reddish Brown', 'Brown', 'Dark Brown', 'Black', 'Yellowish Brown'].map((c) => (
                <button
                  key={c}
                  onClick={() => handleSoilColorChange(c)}
                  disabled={updatingColor}
                  className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${
                    currentSoilColor.toLowerCase() === c.toLowerCase()
                      ? 'bg-earth-100 border-earth-500 text-earth-950 font-extrabold ring-2 ring-earth-500/20'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full inline-block border border-slate-400" style={{
                    backgroundColor: c.toLowerCase().includes('red') ? '#b91c1c' :
                                     c.toLowerCase().includes('black') ? '#1e293b' :
                                     c.toLowerCase().includes('yellow') ? '#d97706' : '#78350f'
                  }}></span>
                  <span>{translateSoilColor(c)}</span>
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                {lang === 'kn' ? 'ಕಸ್ಟಮ್ ಬಣ್ಣ ನಮೂದಿಸಿ:' : 'Custom Color Input:'}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  placeholder={lang === 'kn' ? 'ಉದಾ. ಕಪ್ಪು ಮಣ್ಣು' : 'e.g. Dark Grey'}
                  className="flex-1 px-3 py-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl"
                />
                <button
                  onClick={() => customColor && handleSoilColorChange(customColor)}
                  disabled={!customColor || updatingColor}
                  className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl disabled:opacity-50"
                >
                  {lang === 'kn' ? 'ಅನ್ವಯಿಸಿ' : 'Apply'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </SmartFarmingLayout>
  );
};
