import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { getSoilReport, updateSoilParameters, confirmSoilData } from '../services/soilService.js';
import { getWeatherCurrent } from '../services/weatherService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  KARNATAKA_DISTRICTS_LIST,
  DISTRICT_DISPLAY_LABELS,
  normalizeSupportedDistrict,
  getRegionalSoilDefaults,
  validateAllSoilFieldsForRegion
} from '../utils/regionalSoilValidation.js';
import {
  CheckCircle2, AlertTriangle, XCircle, Edit3, ShieldCheck,
  ArrowRight, Loader2, MapPin, Sparkles, CloudSun
} from 'lucide-react';

export const SoilVerifyPage = () => {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { lang, t, translateDistrict } = useLanguage();

  const [report, setReport] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(profile?.district || 'Chikkaballapura');
  const [editedValues, setEditedValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [liveWeather, setLiveWeather] = useState(null);
  const [error, setError] = useState('');
  const [bannerMsg, setBannerMsg] = useState(null);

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

        const resolvedDist = data.district || profile?.district || 'Chikkaballapura';
        setSelectedDistrict(resolvedDist);
        if (data.liveWeather) {
          setLiveWeather(data.liveWeather);
        } else {
          getWeatherCurrent(resolvedDist, 'Karnataka').then(setLiveWeather).catch(() => {});
        }

        const regDefaults = getRegionalSoilDefaults(resolvedDist);
        const initialEdits = {};
        const params = data.parameters || {};

        for (const key of Object.keys(paramLabels)) {
          const item = params[key];
          if (item && item.normalizedValue !== null && item.normalizedValue !== undefined) {
            initialEdits[key] = item.normalizedValue;
          } else if (item && item.value !== null && item.value !== undefined) {
            initialEdits[key] = item.value;
          } else if (regDefaults[key] !== undefined) {
            // Auto-fill missing parameter using regional estimate
            initialEdits[key] = regDefaults[key];
          } else {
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

  const regionalDefaults = useMemo(
    () => getRegionalSoilDefaults(selectedDistrict),
    [selectedDistrict]
  );

  const fieldErrors = useMemo(
    () => validateAllSoilFieldsForRegion(editedValues, selectedDistrict, lang),
    [editedValues, selectedDistrict, lang]
  );

  const hasValidationErrors = Object.keys(fieldErrors).length > 0;

  const handleDistrictChange = (newDistrict) => {
    setSelectedDistrict(newDistrict);
    setBannerMsg(null);
    getWeatherCurrent(newDistrict, 'Karnataka').then(setLiveWeather).catch(() => {});
    const nextReg = getRegionalSoilDefaults(newDistrict);

    // Update any non-document (estimated or blank) fields to the new region's estimate
    setEditedValues(prev => {
      const next = { ...prev };
      for (const key of ['nitrogen', 'phosphorus', 'potassium', 'ph', 'organicCarbon']) {
        const item = report?.parameters?.[key];
        const cameFromDoc = item && item.value !== null && item.value !== undefined;
        const wasEstimatedOrEmpty =
          !cameFromDoc &&
          (item?.status === 'estimated' || prev[key] === '' || Number(prev[key]) === regionalDefaults[key]);
        if (wasEstimatedOrEmpty && nextReg[key] !== undefined) {
          next[key] = nextReg[key];
        }
      }
      return next;
    });
  };

  const handleValueChange = (key, val) => {
    setBannerMsg(null);
    setEditedValues(prev => ({ ...prev, [key]: val }));
  };

  const handleApplyRegionalEstimate = (key) => {
    if (regionalDefaults[key] === undefined) return;
    setBannerMsg(null);
    setEditedValues(prev => ({ ...prev, [key]: regionalDefaults[key] }));
  };

  const handleSaveEdits = async () => {
    if (hasValidationErrors) {
      const firstErr = Object.values(fieldErrors)[0];
      setBannerMsg({ type: 'error', text: firstErr });
      return;
    }

    setSaving(true);
    setBannerMsg(null);
    try {
      const res = await updateSoilParameters(reportId, editedValues, selectedDistrict);
      setReport(res.report);
      setBannerMsg({
        type: 'success',
        text: lang === 'kn' ? 'ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.' : 'Soil values updated successfully.'
      });
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err.response?.data?.message || (lang === 'kn' ? 'ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.' : 'Failed to update soil values.')
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async () => {
    // 1. Auto-fill any cleared core parameter using the selected region's estimated value
    const finalValues = { ...editedValues };
    const filledFromRegion = [];
    for (const key of ['nitrogen', 'phosphorus', 'potassium', 'ph']) {
      if (finalValues[key] === '' || finalValues[key] === null || finalValues[key] === undefined) {
        if (regionalDefaults[key] !== undefined) {
          finalValues[key] = regionalDefaults[key];
          filledFromRegion.push(key);
        }
      }
    }
    if (filledFromRegion.length > 0) {
      setEditedValues(finalValues);
    }

    // 2. Strict regional limit check before confirming
    const finalErrors = validateAllSoilFieldsForRegion(finalValues, selectedDistrict, lang);
    if (Object.keys(finalErrors).length > 0) {
      setBannerMsg({ type: 'error', text: Object.values(finalErrors)[0] });
      return;
    }

    const n = Number(finalValues.nitrogen);
    const p = Number(finalValues.phosphorus);
    const k = Number(finalValues.potassium);
    const ph = Number(finalValues.ph);

    if (isNaN(n) || isNaN(p) || isNaN(k) || isNaN(ph)) {
      setBannerMsg({
        type: 'error',
        text: lang === 'kn'
          ? 'ಬೆಳೆ ಶಿಫಾರಸು ಪಡೆಯಲು ದಯವಿಟ್ಟು ಸಾರಜನಕ (N), ರಂಜಕ (P), ಪೊಟ್ಯಾಷಿಯಂ (K) ಮತ್ತು ಮಣ್ಣಿನ pH ಮೌಲ್ಯಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.'
          : 'Please provide valid numbers for Nitrogen (N), Phosphorus (P), Potassium (K), and pH.'
      });
      return;
    }

    setSaving(true);
    setBannerMsg(null);
    try {
      await updateSoilParameters(reportId, finalValues, selectedDistrict);
      await confirmSoilData(reportId, selectedDistrict);
      setIsConfirmed(true);

      const usedRegional = filledFromRegion.length > 0 || Object.keys(paramLabels).some(key => {
        const item = report?.parameters?.[key];
        return ['nitrogen', 'phosphorus', 'potassium', 'ph'].includes(key) && (item?.value === null || item?.value === undefined);
      });

      const sourceTag = usedRegional ? 'location_estimated' : 'lab_report';
      const rw = report?.reportWeather || {};
      const weatherQuery = [
        rw.temperature !== null && rw.temperature !== undefined ? `&temp=${rw.temperature}` : (liveWeather?.temperature !== undefined ? `&temp=${liveWeather.temperature}` : ''),
        rw.humidity !== null && rw.humidity !== undefined ? `&humidity=${rw.humidity}` : (liveWeather?.humidity !== undefined ? `&humidity=${liveWeather.humidity}` : ''),
        rw.rainfall !== null && rw.rainfall !== undefined ? `&rainfall=${rw.rainfall}` : (liveWeather?.rainfall !== undefined ? `&rainfall=${liveWeather.rainfall}` : '')
      ].join('');
      navigate(`/crop?N=${n}&P=${p}&K=${k}&ph=${ph}&district=${encodeURIComponent(selectedDistrict)}&soilReportId=${reportId}&source=${sourceTag}&locked=1${weatherQuery}`);
    } catch (err) {
      setBannerMsg({
        type: 'error',
        text: err.response?.data?.message || (lang === 'kn' ? 'ಮಣ್ಣಿನ ದತ್ತಾಂಶ ದೃಢೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.' : 'Failed to confirm soil data.')
      });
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

  const firstFieldError = Object.values(fieldErrors)[0];

  return (
    <SmartFarmingLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Page Title & Actions */}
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
              {lang === 'kn' ? 'AI ಗ್ರಹಿಸಿದ ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳು:' : 'Inspect extracted values from document:'}{' '}
              <span className="font-bold text-slate-800">{report?.fileName}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Region / District selector */}
            <div className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm">
              <MapPin className="w-4 h-4 text-farm-600 shrink-0" />
              <select
                value={selectedDistrict}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="text-xs font-bold text-slate-900 bg-transparent outline-none cursor-pointer"
                title="Select District Region"
              >
                {KARNATAKA_DISTRICTS_LIST.map(d => (
                  <option key={d} value={d}>
                    {lang === 'kn' ? translateDistrict(d) : (DISTRICT_DISPLAY_LABELS[d] || d)}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSaveEdits}
              disabled={saving || hasValidationErrors}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 font-bold text-xs transition-colors flex items-center gap-2"
            >
              <Edit3 className="w-4 h-4" />
              <span>{lang === 'kn' ? 'ತಿದ್ದಿದ ವಿವರ ಉಳಿಸಿ' : 'Save Edits'}</span>
            </button>

            <button
              onClick={handleConfirm}
              disabled={saving || hasValidationErrors}
              className="px-5 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 disabled:opacity-50 text-white font-extrabold text-xs shadow-md shadow-farm-600/30 transition-all flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{lang === 'kn' ? 'ದೃಢೀಕರಿಸಿ & ಬೆಳೆ ಶಿಫಾರಸು ಪಡೆಯಿರಿ' : 'Confirm & Predict Crops'}</span>
            </button>
          </div>
        </div>

        {/* Live Regional Validation Error / Feedback Banner */}
        {(firstFieldError || bannerMsg) && (
          <div
            className={`p-4 rounded-2xl border flex items-center gap-3 text-xs font-semibold ${
              firstFieldError || bannerMsg?.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {firstFieldError || bannerMsg?.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
            )}
            <span>{firstFieldError || bannerMsg?.text}</span>
          </div>
        )}

        {/* Live Weather Context Strip (Taken from Report or Live Weather App) */}
        {(liveWeather || report?.reportWeather?.temperature !== null) && (
          <div className="bg-blue-50/70 border border-blue-200 px-5 py-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-blue-900 font-bold">
              <CloudSun className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                {report?.reportWeather?.temperature !== null && report?.reportWeather?.temperature !== undefined
                  ? (lang === 'kn' ? 'ವರದಿಯಿಂದ ಹವಾಮಾನ:' : 'Weather from Report:')
                  : (lang === 'kn' ? `${translateDistrict(selectedDistrict)} ನೈಜ ಹವಾಮಾನ (ಸ್ವಯಂಚಾಲಿತ):` : `Live Weather for ${selectedDistrict} (Auto-applied):`)}
              </span>
            </div>
            <div className="flex items-center gap-4 font-bold text-slate-800">
              <span>🌡 {report?.reportWeather?.temperature ?? liveWeather?.temperature}°C</span>
              <span>💧 {report?.reportWeather?.humidity ?? liveWeather?.humidity}%</span>
              <span>☔ {report?.reportWeather?.rainfall ?? liveWeather?.rainfall} mm</span>
            </div>
          </div>
        )}

        {/* Parameters Grid */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 mb-6">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {lang === 'kn' ? 'ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ' : 'Soil Parameter'} ({translateDistrict(selectedDistrict)})
            </span>
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500">
              <span className="flex items-center gap-1 text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಗ್ರಹಿಸಿದೆ' : 'Extracted'}
              </span>
              <span className="flex items-center gap-1 text-indigo-600">
                <MapPin className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಪ್ರಾದೇಶಿಕ ಅಂದಾಜು' : 'Regional Estimate'}
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <AlertTriangle className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಪರಿಶೀಲಿಸಿ' : 'Verify'}
              </span>
              <span className="flex items-center gap-1 text-red-600">
                <XCircle className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಅಮಾನ್ಯ / ಲಭ್ಯವಿಲ್ಲ' : 'Invalid / Missing'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(paramLabels).map(([key, info]) => {
              const item = report?.parameters?.[key] || {};
              const currentInput = editedValues[key];
              const rowError = fieldErrors[key];
              const regRange = regionalDefaults.ranges?.[key];
              const regEstimate = regionalDefaults[key];

              const cameFromDoc = item.value !== null && item.value !== undefined;
              const isEmpty = currentInput === '' || currentInput === undefined || currentInput === null;
              const matchesRegionalEst =
                !cameFromDoc && regEstimate !== undefined && !isEmpty && Number(currentInput) === Number(regEstimate);
              const isEdited =
                !isEmpty &&
                !matchesRegionalEst &&
                (cameFromDoc ? Number(currentInput) !== Number(item.normalizedValue) : true);

              let status = 'missing';
              if (rowError) {
                status = 'invalid';
              } else if (matchesRegionalEst || (!cameFromDoc && item.status === 'estimated' && !isEmpty && !isEdited)) {
                status = 'estimated';
              } else if (isEdited) {
                status = 'edited';
              } else if (cameFromDoc) {
                status = item.status === 'verify' ? 'verify' : 'extracted';
              }

              return (
                <div
                  key={key}
                  className={`p-4 rounded-2xl border transition-all space-y-2 ${
                    rowError
                      ? 'bg-red-50/70 border-red-300'
                      : status === 'estimated'
                      ? 'bg-indigo-50/40 border-indigo-200'
                      : status === 'missing' && info.required
                      ? 'bg-red-50/50 border-red-200'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-[220px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 text-sm block">{info.name}</span>
                        {info.required && (
                          <span className="text-red-500 font-bold text-xs" title="Required">*</span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 block">
                        {lang === 'kn' ? 'ವರದಿಯಲ್ಲಿರುವ ಮೌಲ್ಯ: ' : 'Document Value: '}
                        {cameFromDoc
                          ? `${item.value} ${item.originalUnit || info.unit}`
                          : (lang === 'kn' ? 'ವರದಿಯಲ್ಲಿಲ್ಲ' : 'Not found in report')}
                      </span>
                      {regRange && (
                        <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
                          {lang === 'kn'
                            ? `${translateDistrict(selectedDistrict)} ವ್ಯಾಪ್ತಿ: ${regRange.min} – ${regRange.max} ${info.unit}`
                            : `${selectedDistrict} limit: ${regRange.min} – ${regRange.max} ${info.unit}`}
                        </span>
                      )}
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {status === 'invalid' && (
                        <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-[11px] font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> {lang === 'kn' ? 'ಅಮಾನ್ಯ ಮೌಲ್ಯ' : 'Out of Regional Range'}
                        </span>
                      )}
                      {status === 'extracted' && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> ✓ {lang === 'kn' ? 'ಗ್ರಹಿಸಿದೆ' : 'Extracted'}
                        </span>
                      )}
                      {status === 'estimated' && (
                        <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {lang === 'kn' ? `${translateDistrict(selectedDistrict)} ಅಂದಾಜು` : `${selectedDistrict} Estimate`}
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

                      {isEmpty && regEstimate !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleApplyRegionalEstimate(key)}
                          className="px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold flex items-center gap-1 transition-colors"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{lang === 'kn' ? `ಅಂದಾಜು ಬಳಸಿ (${regEstimate})` : `Use ${selectedDistrict} Est. (${regEstimate})`}</span>
                        </button>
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
                        className={`w-32 px-3 py-2 text-sm font-bold text-slate-900 bg-white border rounded-xl focus:ring-2 focus:outline-hidden ${
                          rowError
                            ? 'border-red-500 ring-2 ring-red-400/50 focus:ring-red-500'
                            : status === 'missing' && info.required
                            ? 'border-red-400 ring-1 ring-red-400 focus:ring-farm-500'
                            : 'border-slate-300 focus:ring-farm-500'
                        }`}
                      />
                      <span className="text-xs font-semibold text-slate-500 min-w-[50px]">{info.unit}</span>
                    </div>
                  </div>

                  {rowError && (
                    <p className="text-xs font-bold text-red-700 flex items-center gap-1.5 pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{rowError}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500 font-medium">
              {lang === 'kn'
                ? `* ವರದಿಯಲ್ಲಿಲ್ಲದ ಮೌಲ್ಯಗಳನ್ನು ${translateDistrict(selectedDistrict)} ಪ್ರದೇಶದ ಮಣ್ಣಿನ ಅಂದಾಜಿನಿಂದ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿ ಮಾಡಲಾಗುತ್ತದೆ.`
                : `* Any missing values from the lab report are estimated using ${selectedDistrict}'s NBSS&LUP regional soil survey profile.`}
            </p>

            <button
              onClick={handleConfirm}
              disabled={saving || hasValidationErrors}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-farm-600 hover:bg-farm-700 disabled:opacity-50 text-white font-extrabold text-sm shadow-lg shadow-farm-600/30 transition-all flex items-center justify-center gap-2"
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
