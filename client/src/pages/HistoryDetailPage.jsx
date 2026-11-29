import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getHistoryDetail } from '../services/analysisService.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { ArrowLeft, Clock, MapPin, FileText, Sprout, DollarSign, Droplets, Loader2, Sparkles } from 'lucide-react';

export const HistoryDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, t, translateDistrict, translateCrop, translateSuitability, translateText } = useLanguage();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await getHistoryDetail(id);
        setRecord(data);
      } catch (err) {
        console.error('[History Detail Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <SmartFarmingLayout>
        <div className="text-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-farm-600 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-600">
            {lang === 'kn' ? 'ವರದಿ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : 'Loading analysis session report...'}
          </p>
        </div>
      </SmartFarmingLayout>
    );
  }

  if (!record) {
    return (
      <SmartFarmingLayout>
        <div className="text-center py-16">
          <p className="text-sm font-bold text-slate-700">{lang === 'kn' ? 'ವರದಿ ಕಂಡುಬಂದಿಲ್ಲ.' : 'Record not found.'}</p>
          <Link to="/history" className="text-xs text-farm-600 font-bold hover:underline mt-2 inline-block">
            {lang === 'kn' ? 'ವಿಶ್ಲೇಷಣೆ ಇತಿಹಾಸಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Back to Analysis History'}
          </Link>
        </div>
      </SmartFarmingLayout>
    );
  }

  return (
    <SmartFarmingLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/history')}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'kn' ? 'ಇತಿಹಾಸ ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಿ' : 'Back to History List'}</span>
          </button>
          <span className="text-xs text-slate-400 font-medium">Session ID: {record._id}</span>
        </div>

        {/* Header */}
        <div className="bg-gradient-to-r from-farm-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-farm-300 mb-2">
            <Clock className="w-4 h-4" />
            <span>{lang === 'kn' ? 'ವಿಶ್ಲೇಷಣೆ ಸೇಶನ್ — ' : 'Analysis Session — '}{new Date(record.createdAt).toLocaleString()}</span>
          </div>
          <h1 className="text-3xl font-black text-white">
            {lang === 'kn' ? 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ನಿರ್ಧಾರ ವರದಿ' : 'Smart Farming Decision Report'}
          </h1>
          <p className="text-xs text-slate-300 mt-1 font-medium">
            {t('location')} {translateDistrict(record.location?.district || 'Chikkaballapura')}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : (record.location?.state || 'Karnataka')}
          </p>
        </div>

        {/* Section 1: Confirmed Soil Data */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-earth-600" />
            <span>{lang === 'kn' ? 'ಪರಿಶೀಲಿಸಿದ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಮೌಲ್ಯಗಳು' : 'Confirmed Soil & Environmental Inputs'}</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-medium">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 block text-[10px]">{t('label_nitrogen')}</span>
              <span className="font-extrabold text-slate-900 text-sm">{record.soilData?.N || 90} kg/ha</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 block text-[10px]">{t('label_phosphorus')}</span>
              <span className="font-extrabold text-slate-900 text-sm">{record.soilData?.P || 42} kg/ha</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 block text-[10px]">{t('label_potassium')}</span>
              <span className="font-extrabold text-slate-900 text-sm">{record.soilData?.K || 45} kg/ha</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 block text-[10px]">{t('label_ph')}</span>
              <span className="font-extrabold text-slate-900 text-sm">{record.soilData?.ph || 6.5}</span>
            </div>
          </div>
        </div>

        {/* Section 2: Recommended Crops & XAI */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Sprout className="w-4 h-4 text-farm-600" />
            <span>{lang === 'kn' ? 'ML ಶ್ರೇಣೀಕೃತ ಬೆಳೆಗಳು ಮತ್ತು XAI ವಿವರಣೆ' : 'ML Recommended Crops & XAI'}</span>
          </h3>

          <div className="space-y-3">
            {record.recommendations?.map((item) => (
              <div key={item.crop} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-slate-900 text-sm capitalize">{item.rank}. {translateCrop(item.crop)}</span>
                  <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                    {translateSuitability(item.suitability)}
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-700">
                  {lang === 'kn' ? 'ಹೊಂದಾಣಿಕೆ:' : 'Score:'} {(item.score * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>

          {record.xai?.farmerFriendlyExplanation && (
            <div className="bg-farm-50 p-4 rounded-2xl border border-farm-200 text-xs font-medium text-farm-900 mt-4">
              <strong className="block font-bold text-farm-950 mb-1">
                {lang === 'kn' ? 'ವಿವರಣಾತ್ಮಕ AI ಶ್ರೇಣಿ (XAI):' : 'XAI Rationale:'}
              </strong>
              "{translateText(record.xai.farmerFriendlyExplanation)}"
            </div>
          )}
        </div>

        {/* Section 3: Irrigation */}
        {record.irrigation && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-600" />
              <span>{t('irrigation_title')}</span>
            </h3>
            <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-100 text-xs space-y-1">
              <span className="font-bold text-slate-900 block">
                {lang === 'kn' ? 'ಅಗತ್ಯತೆ:' : 'Requirement:'} {record.irrigation.waterRequirement}
              </span>
              <p className="text-slate-700">{record.irrigation.recommendation}</p>
              <p className="text-slate-500 italic text-[11px]">{record.irrigation.reasoning}</p>
            </div>
          </div>
        )}

      </div>
    </SmartFarmingLayout>
  );
};
