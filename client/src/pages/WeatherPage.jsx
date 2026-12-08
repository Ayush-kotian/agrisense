import React, { useState, useEffect } from 'react';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getWeatherCurrent } from '../services/weatherService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { KARNATAKA_DISTRICTS_LIST, DISTRICT_DISPLAY_LABELS, normalizeSupportedDistrict } from '../utils/regionalSoilValidation.js';
import { CloudSun, Wind, Droplets, MapPin, Calendar, Loader2, AlertTriangle, RefreshCw, Radio } from 'lucide-react';

export const WeatherPage = () => {
  const { profile } = useAuth();
  const { lang, t, translateDistrict } = useLanguage();
  const [district, setDistrict] = useState(normalizeSupportedDistrict(profile?.district));
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile?.district) {
      setDistrict(profile.district);
    }
  }, [profile?.district]);

  const fetchWeather = async (targetDistrict = district) => {
    setLoading(true);
    setError('');
    try {
      const data = await getWeatherCurrent(targetDistrict, profile?.state || 'Karnataka');
      setWeather(data);
    } catch (err) {
      console.error('[Weather Error]', err);
      setWeather(null);
      setError(
        err.response?.data?.message ||
        (lang === 'kn'
          ? `${translateDistrict(targetDistrict)} ಪ್ರಾಂತ್ಯದ ನೈಜ ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.`
          : `Unable to fetch live Weather API data for ${targetDistrict}.`)
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(district);
  }, [district]);

  return (
    <SmartFarmingLayout>
      <div className="space-y-8">
        
        {/* Title & District Picker */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-2 border border-blue-200">
              <CloudSun className="w-4 h-4 text-blue-600" />
              <span>{lang === 'kn' ? 'ಕೃಷಿ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಎಂಜಿನ್' : 'Agricultural Meteorological Engine'}</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('weather_title')}</h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {lang === 'kn'
                ? `${translateDistrict(district)}, ಕರ್ನಾಟಕ ಪ್ರಾಂತ್ಯದ ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ದತ್ತಾಂಶ`
                : `Live regional meteorological data for ${district}, ${profile?.state || 'Karnataka'}`}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
            <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="text-xs font-bold text-slate-500">{t('district_label')}:</span>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="text-xs font-bold text-slate-900 bg-transparent outline-none cursor-pointer"
            >
              {KARNATAKA_DISTRICTS_LIST.map(d => (
                <option key={d} value={d}>
                  {lang === 'kn' ? translateDistrict(d) : (DISTRICT_DISPLAY_LABELS[d] || d)}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : 'Karnataka'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">
              {lang === 'kn' ? 'ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ವಿವರಗಳನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುತ್ತಿದೆ...' : `Fetching live regional weather for ${district}...`}
            </p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 p-8 rounded-3xl text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
            <p className="text-sm font-bold text-red-800">{error}</p>
            <button
              onClick={() => fetchWeather(district)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{lang === 'kn' ? 'ಮರುಪ್ರಯತ್ನಿಸಿ' : 'Retry Live Weather'}</span>
            </button>
          </div>
        ) : weather ? (
          <div className="space-y-6">
            
            {/* Current Weather Card */}
            <div className="bg-gradient-to-br from-blue-900 via-slate-900 to-slate-950 p-8 rounded-3xl text-white shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300 mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{translateDistrict(weather.district)}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : weather.state}</span>
                  </div>
                  <h2 className="text-5xl font-extrabold text-white tracking-tight">{weather.temperature}°C</h2>
                  <p className="text-sm font-semibold text-blue-200 mt-1">
                    {weather.condition} — {weather.description}
                  </p>
                </div>

                <div className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-2 shrink-0">
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>{weather.source || `Live Regional Weather (${weather.district})`}</span>
                </div>
              </div>

              {/* 3 Metrics Grid */}
              <div className="grid grid-cols-3 gap-4 pt-6 text-center">
                <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
                  <Droplets className="w-6 h-6 text-cyan-400 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">{t('label_humidity')}</span>
                  <span className="text-lg font-bold text-white">{weather.humidity}%</span>
                </div>
                <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
                  <CloudSun className="w-6 h-6 text-blue-400 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">
                    {lang === 'kn' ? '30 ದಿನಗಳ ಮಳೆ' : '30-Day Rainfall'}
                  </span>
                  <span className="text-lg font-bold text-white">{weather.rainfall} mm</span>
                </div>
                <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
                  <Wind className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">{lang === 'kn' ? 'ಗಾಳಿಯ ವೇಗ' : 'Wind Speed'}</span>
                  <span className="text-lg font-bold text-white">{weather.windSpeed} km/h</span>
                </div>
              </div>
            </div>

            {/* 5-Day Live Forecast */}
            {weather.forecast && weather.forecast.length > 0 && (
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span>{lang === 'kn' ? 'ಕೃಷಿ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ (5 ದಿನಗಳು)' : '5-Day Regional Agricultural Forecast'}</span>
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {weather.forecast.map((f, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
                      <span className="text-xs font-extrabold text-slate-800 block">{f.day}</span>
                      <span className="text-base font-black text-slate-900 block">{f.tempMax}° / {f.tempMin}°</span>
                      <span className="text-[10px] text-slate-500 font-medium block">{f.condition}</span>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold mt-1">
                        ☔ {f.rainfallProb}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        ) : null}

      </div>
    </SmartFarmingLayout>
  );
};
