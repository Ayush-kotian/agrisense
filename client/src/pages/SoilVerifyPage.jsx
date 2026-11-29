import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getSoilReport, updateSoilParameters, confirmSoilData } from '../services/soilService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  FileText, CheckCircle2, AlertTriangle, XCircle, Edit3, ShieldCheck,
  ArrowRight, Loader2
} from 'lucide-react';

export const SoilVerifyPage = () => {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { lang, t } = useLanguage();

  const [report, setReport] = useState(null);
  const [editedValues, setEditedValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [error, setError] = useState('');

  const paramLabels = {
    nitrogen: { name: lang === 'kn' ? 'ಸಾರಜನಕ (N)' : 'Nitrogen (N)', unit: 'kg/ha', required: true },
    phosphorus: { name: lang === 'kn' ? 'ರಂಜಕ (P)' : 'Phosphorus (P)', unit: 'kg/ha', required: true },
    potassium: { name: lang === 'kn' ? 'ಪೊಟ್ಯಾಷಿಯಂ (K)' : 'Potassium (K)', unit: 'kg/ha', required: true },
    ph: { name: lang === 'kn' ? 'ಮಣ್ಣಿನ pH' : 'Soil pH', unit: 'pH', required: true },
    organicCarbon: { name: lang === 'kn' ? 'ಸಾಂದ್ರ ಇಂಗಾಲ (OC)' : 'Organic Carbon (OC)', unit: '%', required: false },
    sulphur: { name: lang === 'kn' ? 'ಗಂಧಕ (S)' : 'Sulphur (S)', unit: 'ppm', required: false },
    zinc: { name: lang === 'kn' ? 'ಸತು (Zn)' : 'Zinc (Zn)', unit: 'ppm', required: false },
    iron: { name: lang === 'kn' ? 'ಕಬ್ಬಿಣ (Fe)' : 'Iron (Fe)', unit: 'ppm', required: false },
    boron: { name: lang === 'kn' ? 'ಬೋರಾನ್ (B)' : 'Boron (B)', unit: 'ppm', required: false },
    calcium: { name: lang === 'kn' ? 'ಕ್ಯಾಲ್ಸಿಯಂ (Ca)' : 'Calcium (Ca)', unit: 'mg/kg', required: false },
    magnesium: { name: lang === 'kn' ? 'ಮೆಗ್ನೀಷಿಯಂ (Mg)' : 'Magnesium (Mg)', unit: 'mg/kg', required: false }
  };

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const data = await getSoilReport(reportId);
        setReport(data);
        setIsConfirmed(data.isConfirmed || false);

        const initialEdits = {};
        const params = data.parameters || {};

        for (const key of Object.keys(paramLabels)) {
          const item = params[key];
          if (item && item.normalizedValue !== null && item.normalizedValue !== undefined) {
            initialEdits[key] = item.normalizedValue;
          } else if (item && item.value !== null && item.value !== undefined) {
            initialEdits[key] = item.value;
          } else {
            // Keep empty for missing values (DO NOT fabricate numbers)
            initialEdits[key] = '';
          }
        }
        setEditedValues(initialEdits);
      } catch (err) {
        setError(err.response?.data?.message || (lang === 'kn' ? 'ವರದಿ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.' : 'Failed to load soil report.'));
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, [reportId]);

  const handleValueChange = (key, val) => {
    setEditedValues(prev => ({ ...prev, [key]: val }));
  };

  const handleSaveEdits = async () => {
    setSaving(true);
    try {
      const res = await updateSoilParameters(reportId, editedValues);
      setReport(res.report);
      alert(lang === 'kn' ? 'ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.' : 'Soil values updated successfully.');
    } catch (err) {
      alert(err.response?.data?.message || (lang === 'kn' ? 'ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.' : 'Failed to update soil values.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async () => {
    // 1. Strict Validation: Core parameters must have valid numerical values
    const n = editedValues.nitrogen !== '' && editedValues.nitrogen !== null ? Number(editedValues.nitrogen) : null;
    const p = editedValues.phosphorus !== '' && editedValues.phosphorus !== null ? Number(editedValues.phosphorus) : null;
    const k = editedValues.potassium !== '' && editedValues.potassium !== null ? Number(editedValues.potassium) : null;
    const ph = editedValues.ph !== '' && editedValues.ph !== null ? Number(editedValues.ph) : null;

    if (n === null || isNaN(n) || p === null || isNaN(p) || k === null || isNaN(k) || ph === null || isNaN(ph)) {
      alert(lang === 'kn'
        ? 'ಬೆಳೆ ಶಿಫಾರಸು ಪಡೆಯಲು ದಯವಿಟ್ಟು ಮುಖ್ಯ ಪೋಷಕಾಂಶಗಳಾದ ಸಾರಜನಕ (N), ರಂಜಕ (P), ಪೊಟ್ಯಾಷಿಯಂ (K) ಮತ್ತು ಮಣ್ಣಿನ pH ಮೌಲ್ಯಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.'
        : 'Please fill in values for the core parameters: Nitrogen (N), Phosphorus (P), Potassium (K), and pH before proceeding to crop prediction.');
      return;
    }

    if (ph < 2.5 || ph > 12.0) {
      alert(lang === 'kn'
        ? 'ದಯವಿಟ್ಟು ಸರಿಯಾದ pH ಮೌಲ್ಯವನ್ನು (2.5 - 12.0) ನಮೂದಿಸಿ.'
        : 'Please enter a valid soil pH value between 2.5 and 12.0.');
      return;
    }

    setSaving(true);
    try {
      await updateSoilParameters(reportId, editedValues);
      await confirmSoilData(reportId);
      setIsConfirmed(true);

      const district = profile?.district || 'Chikkaballapura';
      navigate(`/crop?N=${n}&P=${p}&K=${k}&ph=${ph}&district=${district}&soilReportId=${reportId}&source=lab_report`);
    } catch (err) {
      alert(err.response?.data?.message || (lang === 'kn' ? 'ಮಣ್ಣಿನ ದತ್ತಾಂಶ ದೃಢೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.' : 'Failed to confirm soil data.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SmartFarmingLayout>
        <div className="text-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-farm-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700">
            {lang === 'kn' ? 'ಮಣ್ಣಿನ ವರದಿ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : 'Loading extracted soil lab report...'}
          </p>
        </div>
      </SmartFarmingLayout>
    );
  }

  if (error || !report) {
    return (
      <SmartFarmingLayout>
        <div className="max-w-2xl mx-auto py-12 text-center space-y-4 bg-white p-8 rounded-3xl border border-slate-200 shadow-md">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {lang === 'kn' ? 'ಮಣ್ಣಿನ ವರದಿ ಕಂಡುಬಂದಿಲ್ಲ' : 'Soil Report Not Found'}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {error || (lang === 'kn' ? 'ಸೂಚಿಸಿದ ಮಣ್ಣಿನ ವರದಿಯನ್ನು ಲಭ್ಯಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಹೊಸ ವರದಿಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.' : 'Unable to locate the specified soil laboratory report. Please upload a report photo to extract values.')}
          </p>
          <div className="pt-4">
            <button
              onClick={() => navigate('/soil')}
              className="px-6 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs transition-colors"
            >
              {t('upload_soil_btn')}
            </button>
          </div>
        </div>
      </SmartFarmingLayout>
    );
  }

  return (
    <SmartFarmingLayout>
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-farm-100 text-farm-800 text-xs font-bold mb-2 border border-farm-200">
              <ShieldCheck className="w-4 h-4 text-farm-600" />
              <span>{lang === 'kn' ? 'ರೈತರ ದತ್ತಾಂಶ ದೃಢೀಕರಣ' : 'Farmer Data Verification'}</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              {lang === 'kn' ? 'ಮಣ್ಣಿನ ವರದಿ ವಿವರಗಳ ಪರಿಶೀಲನೆ' : 'Verify Extracted Soil Data'}
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {lang === 'kn' ? 'AI ಗ್ರಹಿಸಿದ ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳು:' : 'Inspect AI-extracted values from document:'} <span className="font-bold text-slate-800">{report?.fileName}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveEdits}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center gap-2"
            >
              <Edit3 className="w-4 h-4" />
              <span>{lang === 'kn' ? 'ತಿದ್ದಿದ ವಿವರ ಉಳಿಸಿ' : 'Save Edits'}</span>
            </button>
            <button
              onClick={handleConfirm}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-extrabold text-xs shadow-md shadow-farm-600/30 transition-all flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{lang === 'kn' ? 'ದೃಢೀಕರಿಸಿ & ಬೆಳೆ ಶಿಫಾರಸು ಪಡೆಯಿರಿ' : 'Confirm & Predict Crops'}</span>
            </button>
          </div>
        </div>

        {/* Parameters Grid */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {lang === 'kn' ? 'ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ' : 'Soil Parameter'}
            </span>
            <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
              <span className="flex items-center gap-1 text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಗ್ರಹಿಸಿದೆ' : 'Extracted'}
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <AlertTriangle className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಪರಿಶೀಲಿಸಿ' : 'Verify'}
              </span>
              <span className="flex items-center gap-1 text-red-600">
                <XCircle className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಲಭ್ಯವಿಲ್ಲ' : 'Missing'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(paramLabels).map(([key, info]) => {
              const item = report?.parameters?.[key] || {};
              const currentInput = editedValues[key];
              const isEdited = currentInput !== '' && currentInput !== undefined && Number(currentInput) !== item.normalizedValue;
              const hasExtractedValue = item.normalizedValue !== null && item.normalizedValue !== undefined;
              const status = isEdited ? 'edited' : hasExtractedValue ? (item.status || 'extracted') : 'missing';

              return (
                <div key={key} className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  status === 'missing' && info.required ? 'bg-red-50/50 border-red-200' : 'bg-slate-50 border-slate-200/80'
                }`}>
                  <div className="min-w-[200px]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 text-sm block">{info.name}</span>
                      {info.required && (
                        <span className="text-red-500 font-bold text-xs" title="Required">*</span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">
                      {lang === 'kn' ? 'ವರದಿಯಲ್ಲಿರುವ ಮೌಲ್ಯ: ' : 'Document Value: '}
                      {item.value !== null && item.value !== undefined
                        ? `${item.value} ${item.originalUnit || info.unit}`
                        : (lang === 'kn' ? 'ಲಭ್ಯವಿಲ್ಲ (ನಮೂದಿಸಿ)' : 'Not found in document')}
                    </span>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    {status === 'extracted' && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> ✓ {lang === 'kn' ? 'ಗ್ರಹಿಸಿದೆ' : 'Extracted'}
                      </span>
                    )}
                    {status === 'verify' && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> ⚠ {lang === 'kn' ? 'ಪರಿಶೀಲಿಸಿ' : 'Verify'}
                      </span>
                    )}
                    {status === 'missing' && (
                      <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-[11px] font-bold flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> ✕ {lang === 'kn' ? 'ಲಭ್ಯವಿಲ್ಲ' : 'Missing'}
                      </span>
                    )}
                    {status === 'edited' && (
                      <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold flex items-center gap-1">
                        <Edit3 className="w-3.5 h-3.5" /> ✎ {lang === 'kn' ? 'ತಿದ್ದಿದ ಮೌಲ್ಯ' : 'Edited'}
                      </span>
                    )}
                  </div>

                  {/* Editable Input Field */}
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={currentInput !== undefined ? currentInput : ''}
                      onChange={(e) => handleValueChange(key, e.target.value)}
                      placeholder={info.required ? (lang === 'kn' ? 'ಅಗತ್ಯ ಮೌಲ್ಯ' : 'Required') : (lang === 'kn' ? 'ಐಚ್ಛಿಕ' : 'Optional')}
                      className={`w-32 px-3 py-2 text-sm font-bold text-slate-900 bg-white border rounded-xl focus:ring-2 focus:ring-farm-500 focus:outline-hidden ${
                        status === 'missing' && info.required ? 'border-red-400 ring-1 ring-red-400' : 'border-slate-300'
                      }`}
                    />
                    <span className="text-xs font-semibold text-slate-500 min-w-[50px]">{info.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500 font-medium">
              {lang === 'kn'
                ? '* ಗುರುತಿಸಿದ ಮುಖ್ಯ ಪೋಷಕಾಂಶಗಳು (N, P, K, pH) ಬೆಳೆ ಶಿಫಾರಸು ಮಾದರಿಗೆ ಕಡ್ಡಾಯವಾಗಿದೆ.'
                : '* Core parameters (N, P, K, and pH) are required to generate high-accuracy ML crop recommendations.'}
            </p>

            <button
              onClick={handleConfirm}
              disabled={saving}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-farm-600 hover:bg-farm-700 text-white font-extrabold text-sm shadow-lg shadow-farm-600/30 transition-all flex items-center justify-center gap-2"
            >
              <span>{lang === 'kn' ? 'ಮೌಲ್ಯ ದೃಢೀಕರಿಸಿ & ML ಮುಂದುವರಿಸಿ' : 'Confirm Soil Data & Proceed to ML'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

      </div>
    </SmartFarmingLayout>
  );
};
