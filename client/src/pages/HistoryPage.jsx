import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getHistoryList, deleteHistory } from '../services/analysisService.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { History, Clock, MapPin, ArrowRight, Trash2, Loader2, FileText } from 'lucide-react';

export const HistoryPage = () => {
  const { lang, t, translateDistrict, translateCrop } = useLanguage();
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      const data = await getHistoryList();
      setHistoryList(data);
    } catch (err) {
      console.error('[History Load Error]', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (id) => {
    const confirmMsg = lang === 'kn'
      ? 'ಈ ಉಳಿಸಿದ ವಿಶ್ಲೇಷಣೆ ದಾಖಲೆಯನ್ನು ಅಳಿಸಲು ನೀವು ಖಚಿತವಾಗಿದ್ದೀರಾ?'
      : 'Are you sure you want to delete this saved analysis record?';
    if (window.confirm(confirmMsg)) {
      try {
        await deleteHistory(id);
        setHistoryList(historyList.filter(item => item._id !== id));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete record.');
      }
    }
  };

  return (
    <SmartFarmingLayout>
      <div className="space-y-8">
        
        {/* Title */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold mb-2 border border-amber-200">
            <History className="w-4 h-4 text-amber-600" />
            <span>{lang === 'kn' ? 'ವಿಶ್ಲೇಷಣೆ ಇತಿಹಾಸ ದಾಖಲೆ' : 'Analysis Archive'}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('history_title')}</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {t('history_subtitle')}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">
              {lang === 'kn' ? 'ವಿಶ್ಲೇಷಣೆ ಇತಿಹಾಸವನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : 'Loading analysis session archive...'}
            </p>
          </div>
        ) : historyList.length > 0 ? (
          <div className="space-y-4">
            {historyList.map((item) => (
              <div
                key={item._id}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-1">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>{lang === 'kn' ? 'ಉಳಿಸಿದ ದಿನಾಂಕ:' : 'Saved on:'} {new Date(item.createdAt).toLocaleString()}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-farm-700 font-extrabold capitalize">
                      {t('top_crop')} {translateCrop(item.recommendations?.[0]?.crop || 'Maize')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {t('location')} {translateDistrict(item.location?.district || 'Chikkaballapura')}, {lang === 'kn' ? 'ಕರ್ನಾಟಕ' : (item.location?.state || 'Karnataka')} | N: {item.soilData?.N || 90} kg/ha, P: {item.soilData?.P || 42} kg/ha, K: {item.soilData?.K || 45} kg/ha
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    to={`/history/${item._id}`}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4 text-amber-400" />
                    <span>{t('view_report')}</span>
                  </Link>

                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 border border-slate-200 transition-colors"
                    title={lang === 'kn' ? 'ದಾಖಲೆ ಅಳಿಸಿ' : 'Delete record'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300">
            <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 mb-1">
              {lang === 'kn' ? 'ಯಾವುದೇ ವಿಶ್ಲೇಷಣೆ ಇತಿಹಾಸ ಕಂಡುಬಂದಿಲ್ಲ' : 'No Analysis History Found'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4 font-medium">
              {lang === 'kn'
                ? 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಕೃಷಿ ವಿಶ್ಲೇಷಣೆ ವರದಿಗಳನ್ನು ಉಳಿಸಿಲ್ಲ. ಮೊದಲ ವರದಿಗಾಗಿ ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'
                : "You haven't saved any farming analysis sessions yet. Upload a soil report to generate your first decision support analysis."}
            </p>
            <Link
              to="/soil"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-md transition-all"
            >
              <span>{t('upload_soil_btn')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      </div>
    </SmartFarmingLayout>
  );
};
