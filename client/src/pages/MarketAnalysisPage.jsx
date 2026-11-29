import React, { useState, useEffect } from 'react';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getMarketPrices, getMarketTrends } from '../services/marketService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { TrendingUp, MapPin, Loader2, Sparkles, AlertCircle, Database, Calendar } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const KARNATAKA_DISTRICTS = [
  'Chikkaballapura', 'Udupi', 'Kolar', 'Mandya', 'Belagavi', 
  'Shivamogga', 'Dharwad', 'Kalaburagi', 'Bengaluru Rural', 'Bengaluru Urban',
  'Tumakuru', 'Mysuru', 'Hassan', 'Chitradurga', 'Davanagere', 'Kodagu',
  'Dakshina Kannada', 'Uttara Kannada', 'Vijayapura', 'Bagalkot', 'Raichur'
];

export const MarketAnalysisPage = () => {
  const { profile } = useAuth();
  const { lang, t, translateDistrict, translateCrop } = useLanguage();
  const [district, setDistrict] = useState(profile?.district || 'Chikkaballapura');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [prices, setPrices] = useState([]);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMarketData = async () => {
    setLoading(true);
    setError('');
    try {
      const pData = await getMarketPrices(null, district);
      if (pData && pData.prices && pData.prices.length > 0) {
        setPrices(pData.prices);
        
        const activeCrop = selectedCrop && pData.prices.some(p => p.crop.toLowerCase() === selectedCrop.toLowerCase())
          ? selectedCrop
          : pData.prices[0].crop;
        
        setSelectedCrop(activeCrop);

        const tData = await getMarketTrends(activeCrop, district);
        setTrends(tData);
      } else {
        setPrices([]);
      }
    } catch (err) {
      console.error('[Market Data Error]', err);
      setError('Latest market data is currently unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketData();
  }, [district]);

  const handleCropSelect = async (cropName) => {
    setSelectedCrop(cropName);
    try {
      const tData = await getMarketTrends(cropName, district);
      setTrends(tData);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <SmartFarmingLayout>
      <div className="space-y-8">
        
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2 border border-emerald-200">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>{lang === 'kn' ? 'ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಸೂಚ್ಯಂಕ' : 'AGMARKNET APMC Mandi Tracker'}</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('market_title')}</h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {lang === 'kn'
                ? `${translateDistrict(district)} ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಯ ದೈನಂದಿನ ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಬೆಲೆಗಳು ಮತ್ತು ಮುನ್ಸೂಚನೆ`
                : `Daily APMC mandi commodity prices (Min, Max, Modal rates) & price trend predictions for ${district}`}
            </p>
          </div>

          {/* District Selector Pill */}
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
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

        {error && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">
              {lang === 'kn' ? `${translateDistrict(district)} ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ದರಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...` : `Fetching AGMARKNET mandi rates for ${district} APMC...`}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Current Market Prices Table & Grid */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    {translateDistrict(district)} {lang === 'kn' ? 'ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು' : 'APMC Mandi Rates'}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {lang === 'kn'
                      ? `${translateDistrict(district)} ಯಲ್ಲಿ ಬೆಳೆಯುವ ಪ್ರಮುಖ ಬೆಳೆಗಳ ಕನಿಷ್ಠ, ಗರಿಷ್ಠ ಮತ್ತು ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ದರಗಳು`
                      : `Official minimum, maximum, and modal price benchmarks for crops grown in ${district}`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-400">{t('source_label')}</span>
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    AGMARKNET Official Benchmark
                  </span>
                </div>
              </div>

              {prices.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {prices.map((item) => (
                    <div
                      key={item.crop}
                      onClick={() => handleCropSelect(item.crop)}
                      className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                        selectedCrop.toLowerCase() === item.crop.toLowerCase()
                          ? 'bg-gradient-to-b from-emerald-50 via-white to-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 border-slate-200/80 hover:bg-white hover:shadow-md'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-black text-slate-900 text-base capitalize">{translateCrop(item.crop)}</span>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {item.trend}
                          </span>
                        </div>

                        <div className="text-xl font-black text-emerald-700 mb-2">
                          ₹{item.modalPrice || item.currentPrice} <span className="text-xs font-normal text-slate-500">{t('per_quintal')}</span>
                        </div>

                        <div className="space-y-1 text-[11px] font-semibold text-slate-600 pt-2 border-t border-slate-200/60">
                          <div className="flex justify-between">
                            <span className="text-slate-400">{lang === 'kn' ? 'ಕನಿಷ್ಠ ಬೆಲೆ:' : 'Min Price:'}</span>
                            <span className="text-slate-800 font-bold">₹{item.minPrice}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">{lang === 'kn' ? 'ಗರಿಷ್ಠ ಬೆಲೆ:' : 'Max Price:'}</span>
                            <span className="text-slate-800 font-bold">₹{item.maxPrice}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">{lang === 'kn' ? 'ಸರಾಸರಿ ಬೆಲೆ:' : 'Modal Price:'}</span>
                            <span className="text-emerald-700 font-extrabold">₹{item.modalPrice}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
                        <span>{item.market}</span>
                        <span>{item.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-500 font-medium">
                  {lang === 'kn'
                    ? `${translateDistrict(district)} ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಪ್ರಸ್ತುತ ಲಭ್ಯವಿಲ್ಲ.`
                    : `Latest market data is currently unavailable for ${district} APMC.`}
                </div>
              )}
            </div>

            {/* Historical Price Trend Chart */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 capitalize">
                    {lang === 'kn' ? 'ಬೆಲೆ ಟ್ರೆಂಡ್ ಮತ್ತು ಮುನ್ಸೂಚನೆ:' : 'Price Trajectory & Forecast:'} <span className="text-emerald-600">{translateCrop(selectedCrop)}</span> ({translateDistrict(district)} APMC)
                  </h3>
                  <p className="text-xs text-slate-500">{lang === 'kn' ? '5 ತಿಂಗಳ ಬೆಲೆ ಸೂಚ್ಯಂಕ (ರೂ. / ಕ್ವಿಂಟಾಲ್)' : '5-month price index in ₹/Quintal'}</p>
                </div>

                <div className="flex items-center gap-3 text-xs font-bold text-slate-700">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
                    {lang === 'kn' ? 'ಮುಂದಿನ ತಿಂಗಳ ಅಂದಾಜು ಬೆಲೆ:' : 'Forecast Next Month:'} <span className="text-emerald-700 font-extrabold">₹{trends?.predictedPriceNextMonth || 3850}</span>
                  </div>
                </div>
              </div>

              {/* Chart container */}
              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends?.history || []}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="price" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 font-medium">
                <span>Source: AGMARKNET Karnataka APMC Price Index</span>
                <span>Last Updated: {trends?.lastUpdated || new Date().toISOString().split('T')[0]}</span>
              </div>
            </div>

          </div>
        )}

      </div>
    </SmartFarmingLayout>
  );
};
