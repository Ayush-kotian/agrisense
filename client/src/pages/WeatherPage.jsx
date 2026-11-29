import React, { useState, useEffect } from 'react';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getWeatherCurrent } from '../services/weatherService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { CloudSun, Wind, Droplets, Thermometer, MapPin, Calendar, Loader2 } from 'lucide-react';

export const WeatherPage = () => {
  const { profile } = useAuth();
  const { lang, t, translateDistrict } = useLanguage();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const data = await getWeatherCurrent(profile?.district || 'Chikkaballapura', profile?.state || 'Karnataka');
        setWeather(data);
      } catch (err) {
        console.error('[Weather Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [profile]);

  return (
    <SmartFarmingLayout>
      <div className="space-y-8">
        
        {/* Title */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-2 border border-blue-200">
            <CloudSun className="w-4 h-4 text-blue-600" />
            <span>{lang === 'kn' ? 'ಕೃಷಿ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಎಂಜಿನ್' : 'Agricultural Meteorological Engine'}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('weather_title')}</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {lang === 'kn'
              ? `${translateDistrict(profile?.district || 'Chikkaballapura')}, ಕರ್ನಾಟಕ ಪ್ರಾಂತ್ಯದ ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ದತ್ತಾಂಶ`
              : `Real-time environmental weather data for ${profile?.district || 'Chikkaballapura'}, ${profile?.state || 'Karnataka'}`}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">
              {lang === 'kn' ? 'ಹವಾಮಾನ ವಿವರಗಳನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುತ್ತಿದೆ...' : 'Fetching environmental weather metrics...'}
            </p>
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
                    {lang === 'kn' ? 'ಸಾಧಾರಣ ಹವಾಮಾನ' : weather.condition} — {weather.description}
                  </p>
                </div>

                {weather.isMock && (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold shrink-0">
                    {weather.dataSourceLabel}
                  </div>
                )}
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
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">{t('label_rainfall')}</span>
                  <span className="text-lg font-bold text-white">{weather.rainfall} mm</span>
                </div>
                <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
                  <Wind className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">{lang === 'kn' ? 'ಗಾಳಿಯ ವೇಗ' : 'Wind Speed'}</span>
                  <span className="text-lg font-bold text-white">{weather.windSpeed} km/h</span>
                </div>
              </div>
            </div>

            {/* 5-Day Forecast */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>{lang === 'kn' ? 'ಕೃಷಿ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ (5 ದಿನಗಳು)' : 'Agricultural Weather Forecast'}</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(weather.forecast || [
                  { day: 'Mon', tempMax: 28, tempMin: 21, condition: 'Clear Sky', rainfallProb: 10 },
                  { day: 'Tue', tempMax: 27, tempMin: 20, condition: 'Partly Cloudy', rainfallProb: 25 },
                  { day: 'Wed', tempMax: 26, tempMin: 19, condition: 'Light Rain', rainfallProb: 65 },
                  { day: 'Thu', tempMax: 25, tempMin: 19, condition: 'Moderate Rain', rainfallProb: 80 },
                  { day: 'Fri', tempMax: 27, tempMin: 20, condition: 'Partly Cloudy', rainfallProb: 30 }
                ]).map((f, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
                    <span className="text-xs font-extrabold text-slate-800 block">
                      {lang === 'kn'
                        ? (f.day === 'Mon' ? 'ಸೋಮ' : f.day === 'Tue' ? 'ಮಂಗಳ' : f.day === 'Wed' ? 'ಬುಧ' : f.day === 'Thu' ? 'ಗುರು' : 'ಶುಕ್ರ')
                        : f.day}
                    </span>
                    <span className="text-base font-black text-slate-900 block">{f.tempMax}° / {f.tempMin}°</span>
                    <span className="text-[10px] text-slate-500 font-medium block">{f.condition}</span>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold mt-1">
                      ☔ {f.rainfallProb}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : null}

      </div>
    </SmartFarmingLayout>
  );
};
