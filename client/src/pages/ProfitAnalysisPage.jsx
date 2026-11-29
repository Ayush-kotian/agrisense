import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { calculateProfitability } from '../services/profitService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { DollarSign, TrendingUp, Sliders, ShieldAlert, Loader2, Sparkles, MapPin } from 'lucide-react';

const KARNATAKA_DISTRICTS = [
  'Chikkaballapura', 'Udupi', 'Kolar', 'Mandya', 'Belagavi', 
  'Shivamogga', 'Dharwad', 'Kalaburagi', 'Bengaluru Rural', 'Bengaluru Urban',
  'Tumakuru', 'Mysuru', 'Hassan', 'Chitradurga', 'Davanagere', 'Kodagu',
  'Dakshina Kannada', 'Uttara Kannada', 'Vijayapura', 'Bagalkot', 'Raichur'
];

export const ProfitAnalysisPage = () => {
  const [searchParams] = useSearchParams();
  const { profile } = useAuth();
  const { lang, t, translateDistrict, translateCrop, translateSuitability } = useLanguage();
  
  const [district, setDistrict] = useState(searchParams.get('district') || profile?.district || 'Chikkaballapura');
  const [farmArea, setFarmArea] = useState(profile?.farmAreaHectares || 2.5);
  const [profitData, setProfitData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProfitData = async () => {
    setLoading(true);
    try {
      const res = await calculateProfitability([], farmArea, district, 'Karnataka');
      setProfitData(res.profitMatrix || []);
    } catch (err) {
      console.error('[Profit Calculation Error]', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfitData();
  }, [farmArea, district]);

  return (
    <SmartFarmingLayout>
      <div className="space-y-8">
        
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold mb-2 border border-purple-200">
              <DollarSign className="w-4 h-4 text-purple-600" />
              <span>{lang === 'kn' ? 'ಜಿಲ್ಲಾ ಬೆಳೆ ಲಾಭದಾಯಿಕತೆ ಸೂಚ್ಯಂಕ' : 'District Multi-Crop Profitability Matrix'}</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('profit_title')}</h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {lang === 'kn'
                ? `${translateDistrict(district)} ಪ್ರಾಂತ್ಯದ ಬೆಳೆಗಳ ಆದಾಯ, ಇಳುವರಿ, ಬೇಸಾಯ ವೆಚ್ಚ ಹಾಗೂ ನಿವ್ವಳ ಲಾಭದ ಅಂದಾಜು`
                : `Transparent revenue, yield, cultivation cost, and profit projections for crops grown in ${district}`}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* District Selector Pill */}
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xs">
              <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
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

            {/* Farm Area Input */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-xs">
              <Sliders className="w-4 h-4 text-purple-600" />
              <label className="text-xs font-bold text-slate-700">{lang === 'kn' ? 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (ಹೆ):' : 'Farm Area (Ha):'}</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="50"
                value={farmArea}
                onChange={(e) => setFarmArea(Number(e.target.value))}
                className="w-16 px-2 py-1 text-xs font-extrabold text-slate-900 bg-slate-100 rounded-lg border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200/80 flex items-start gap-3 text-xs text-purple-950 font-medium">
          <ShieldAlert className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block mb-0.5">
              {lang === 'kn' ? `ಪಾರದರ್ಶಕ ಆರ್ಥಿಕ ಲೆಕ್ಕಾಚಾರ (${translateDistrict(district)} ಎಪಿಎಂಸಿ ದರಗಳು)` : `Transparent Economic Rationale (${district} APMC Benchmarks)`}
            </span>
            <span>
              {lang === 'kn'
                ? `ಎಲ್ಲಾ ಲಾಭ, ಆದಾಯ ಮತ್ತು ಇಳುವರಿ ಮೌಲ್ಯಗಳು ${translateDistrict(district)} ಪ್ರಾದೇಶಿಕ ಎಪಿಎಂಸಿ ದರಗಳು ಮತ್ತು ಪ್ರಮಾಣಿತ ಬೇಸಾಯ ವೆಚ್ಚಗಳ ಆಧಾರದ ಮೇಲೆ AI ಸಿದ್ಧಪಡಿಸಿದ ಅಂದಾಜಾಗಿದೆ.`
                : `All profit, revenue, and yield metrics are AI-assisted estimates derived from ${district} regional mandi rates and standard agricultural cultivation costs.`}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">
              {lang === 'kn' ? `${translateDistrict(district)} ಬೆಳೆಗಳ ಲಾಭದ ಲೆಕ್ಕಾಚಾರ ಮಾಡಲಾಗುತ್ತಿದೆ...` : `Calculating multi-crop economic matrix for ${district}...`}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {lang === 'kn' ? `${translateDistrict(district)} ಬೆಳೆಗಳ ಆರ್ಥಿಕ ಹೋಲಿಕೆ ಲೆಕ್ಕಾಚಾರ` : `Economic Comparison Matrix for ${district} Crops`}
              </h2>
              <span className="text-xs font-bold text-slate-500">
                {lang === 'kn' ? `ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ: ${farmArea} ಹೆಕ್ಟೇರ್` : `Farm Scale: ${farmArea} Hectares`}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">{lang === 'kn' ? 'ಪ್ರಾದೇಶಿಕ ಬೆಳೆ' : 'Regionally Grown Crop'}</th>
                    <th className="px-6 py-4">{lang === 'kn' ? 'ಹೊಂದಾಣಿಕೆ' : 'Agronomic Fit'}</th>
                    <th className="px-6 py-4">{lang === 'kn' ? 'ಅಂದಾಜು ಇಳುವರಿ' : 'Expected Yield'}</th>
                    <th className="px-6 py-4">{lang === 'kn' ? 'ಎಪಿಎಂಸಿ ಬೆಲೆ' : 'APMC Market Price'}</th>
                    <th className="px-6 py-4">{lang === 'kn' ? 'ಬೇಸಾಯ ವೆಚ್ಚ' : 'Est. Cultivation Cost'}</th>
                    <th className="px-6 py-4">{lang === 'kn' ? 'ಅಂದಾಜು ಆದಾಯ' : 'Expected Revenue'}</th>
                    <th className="px-6 py-4 text-right">{lang === 'kn' ? 'ನಿವ್ವಳ ಲಾಭ' : 'Expected Net Profit'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {profitData.map((row) => (
                    <tr key={row.crop} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-extrabold text-slate-900 capitalize text-sm">
                        {translateCrop(row.displayName || row.crop)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          row.suitability === 'High' || row.suitability === 'Highly Recommended'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {translateSuitability(row.suitability)}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">
                        {row.totalYield} {lang === 'kn' ? 'ಕ್ವಿಂಟಾಲ್' : 'Q'} <span className="text-[10px] text-slate-400">({row.expectedYieldPerHectare} Q/ha)</span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">
                        ₹{row.expectedPricePerQuintal?.toLocaleString()} {t('per_quintal')}
                      </td>
                      <td className="px-6 py-4 font-bold text-red-600">
                        ₹{row.totalCost?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">
                        ₹{row.totalRevenue?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-black text-emerald-700 text-sm">
                        ₹{row.netProfit?.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </SmartFarmingLayout>
  );
};
