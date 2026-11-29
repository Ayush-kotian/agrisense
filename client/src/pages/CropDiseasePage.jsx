import React, { useState, useEffect, useRef } from 'react';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { detectCropDisease, getDiseaseHistory } from '../services/diseaseService.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  Upload, Camera, Bug, AlertTriangle, CheckCircle2, ShieldCheck,
  Sparkles, RefreshCw, Layers, Leaf, AlertOctagon, Info, ArrowRight,
  TrendingDown, Check, Activity
} from 'lucide-react';

export const CropDiseasePage = () => {
  const { lang, t } = useLanguage();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [cropHint, setCropHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('organic'); // 'organic' | 'chemical' | 'preventive'
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const fileInputRef = useRef(null);

  const CROP_OPTIONS = [
    { value: '', label: lang === 'kn' ? '⚡ ಸ್ವಯಂ ಪತ್ತೆ (Auto-Detect)' : '⚡ Auto-Detect Crop' },
    { value: 'Tomato', label: lang === 'kn' ? 'ಟೊಮೆಟೊ (Tomato)' : 'Tomato' },
    { value: 'Potato', label: lang === 'kn' ? 'ಆಲೂಗಡ್ಡೆ (Potato)' : 'Potato' },
    { value: 'Corn', label: lang === 'kn' ? 'ಮೆಕ್ಕೆಜೋಳ (Corn/Maize)' : 'Corn / Maize' },
    { value: 'Rice', label: lang === 'kn' ? 'ಬತ್ತ / ಅಕ್ಕಿ (Rice/Paddy)' : 'Rice / Paddy' },
    { value: 'Cotton', label: lang === 'kn' ? 'ಹತ್ತಿ (Cotton)' : 'Cotton' },
    { value: 'Grape', label: lang === 'kn' ? 'ದ್ರಾಕ್ಷಿ (Grape)' : 'Grape' },
    { value: 'Apple', label: lang === 'kn' ? 'ಸೇಬು (Apple)' : 'Apple' },
    { value: 'Chilli', label: lang === 'kn' ? 'ಮೆಣಸಿನಕಾಯಿ (Chilli)' : 'Chilli / Pepper' },
  ];

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await getDiseaseHistory();
      if (res && res.success && Array.isArray(res.history)) {
        setHistory(res.history);
      }
    } catch (err) {
      console.warn('[CropDiseasePage] History fetch error:', err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileSelect = (file) => {
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError(
        lang === 'kn'
          ? 'ಅಮಾನ್ಯ ಫೈಲ್ ಮಾದರಿ. ದಯವಿಟ್ಟು JPG, PNG ಅಥವಾ WEBP ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.'
          : 'Invalid file format. Please upload a clear JPG, PNG, or WEBP leaf photo.'
      );
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError(
        lang === 'kn'
          ? 'ಫೈಲ್ ಗಾತ್ರ 15MB ಮಿತಿ ಮೀರಿದೆ.'
          : 'File size exceeds 15MB limit. Please upload a smaller photo.'
      );
      return;
    }

    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError(
        lang === 'kn'
          ? 'ದಯವಿಟ್ಟು ಮೊದಲು ಬೆಳೆಯ ಎಲೆಯ ಫೋಟೋವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
          : 'Please select or capture a crop leaf photo first.'
      );
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      if (cropHint) {
        formData.append('cropHint', cropHint);
      }

      const res = await detectCropDisease(formData);
      if (res && res.success && res.diagnosis) {
        setDiagnosis(res.diagnosis);
        fetchHistory(); // refresh history list
      } else {
        throw new Error(res.message || 'Diagnosis failed');
      }
    } catch (err) {
      console.error('[Disease Detection Error]', err);
      const msg = err.response?.data?.message || err.message;
      setError(msg || (lang === 'kn' ? 'ರೋಗ ಪತ್ತೆ ವಿಫಲವಾಗಿದೆ.' : 'Disease diagnosis failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setDiagnosis(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getSeverityBadge = (severity, isHealthy) => {
    if (isHealthy || severity === 'Healthy') {
      return (
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          {lang === 'kn' ? 'ಆರೋಗ್ಯಕರ' : 'Healthy'}
        </span>
      );
    }
    if (severity === 'Severe') {
      return (
        <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold border border-red-300 flex items-center gap-1.5">
          <AlertOctagon className="w-3.5 h-3.5 text-red-600" />
          {lang === 'kn' ? 'ತೀವ್ರ ಸೋಂಕು' : 'Severe Infection'}
        </span>
      );
    }
    if (severity === 'Moderate') {
      return (
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-300 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          {lang === 'kn' ? 'ಮಧ್ಯಮ ಸೋಂಕು' : 'Moderate Infection'}
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-bold border border-yellow-300 flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5 text-yellow-600" />
        {lang === 'kn' ? 'ಕಡಿಮೆ ಸೋಂಕು' : 'Mild Infection'}
      </span>
    );
  };

  return (
    <SmartFarmingLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-12">

        {/* Page Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold mb-3 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'kn' ? 'ಕಂಪ್ಯೂಟರ್ ವಿಷನ್ ಮತ್ತು ಸಸ್ಯ ರೋಗಶಾಸ್ತ್ರ' : 'Computer Vision & Deep Pathology'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-2 flex items-center gap-3">
              <Bug className="w-8 h-8 text-amber-400 shrink-0" />
              <span>{t('disease_title')}</span>
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed">
              {t('disease_subtitle')}
            </p>
          </div>
        </div>

        {/* MAIN SCAN & DIAGNOSIS WORKFLOW */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Upload & Parameters (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-amber-600" />
                  <span>{t('upload_leaf_title')}</span>
                </h2>
                {previewUrl && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-bold text-slate-500 hover:text-red-600 transition-colors flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{lang === 'kn' ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset'}</span>
                  </button>
                )}
              </div>

              {/* Crop Hint Selection */}
              <div className="mb-4">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t('crop_hint_label')}
                </label>
                <select
                  value={cropHint}
                  onChange={(e) => setCropHint(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer"
                >
                  {CROP_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag and Drop Upload Area */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  previewUrl
                    ? 'border-amber-400 bg-amber-50/20'
                    : 'border-slate-300 hover:border-amber-500 bg-slate-50/80 hover:bg-amber-50/10'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  accept="image/jpeg,image/png,image/jpg,image/webp"
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="space-y-3">
                    <div className="relative mx-auto w-full max-h-56 rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900">
                      <img
                        src={previewUrl}
                        alt="Crop leaf preview"
                        className="w-full h-52 object-contain"
                      />
                      <div className="absolute top-2 right-2 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                        {lang === 'kn' ? 'ವೀಕ್ಷಣೆ' : 'Preview'}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      {selectedFile?.name} ({(selectedFile?.size / (1024 * 1024)).toFixed(2)} MB)
                    </p>
                    <p className="text-[11px] text-amber-700 font-semibold">
                      {lang === 'kn' ? 'ಬದಲಾಯಿಸಲು ಬೇರೆ ಫೋಟೋ ಕ್ಲಿಕ್ ಮಾಡಿ' : 'Click to select a different photo'}
                    </p>
                  </div>
                ) : (
                  <div className="py-6 space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
                      <Upload className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {t('upload_leaf_drag')}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {t('upload_leaf_formats')}
                      </p>
                    </div>
                    <span className="inline-block px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">
                      {lang === 'kn' ? 'ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಿ' : 'Choose File'}
                    </span>
                  </div>
                )}
              </div>

              {/* Guidance Tip */}
              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {t('clear_photo_tip')}
                </p>
              </div>

              {/* Error Message Alert */}
              {error && (
                <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-3">
                  <AlertOctagon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div className="leading-relaxed font-semibold">
                    {error}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading || !selectedFile}
                className={`w-full mt-5 py-3.5 px-6 rounded-xl font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                  loading || !selectedFile
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/30'
                }`}
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t('btn_diagnosing')}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{t('btn_diagnose')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Diagnosis Report & Treatment Tabs (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {loading && (
              <div className="bg-white rounded-3xl p-12 border border-slate-200 shadow-sm text-center space-y-4">
                <div className="relative mx-auto w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-4 border-amber-200 animate-ping opacity-50"></div>
                  <div className="relative w-20 h-20 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-lg">
                    <Leaf className="w-10 h-10 animate-bounce" />
                  </div>
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {lang === 'kn' ? 'ಎಲೆ ಅಂಗಾಂಶ ಹಾಗೂ ರೋಗಶಾಸ್ತ್ರ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...' : 'Analyzing Leaf Tissue & Pathology...'}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {lang === 'kn'
                    ? 'ಕಂಪ್ಯೂಟರ್ ವಿಷನ್ ಮತ್ತು ಸಸ್ಯಶಾಸ್ತ್ರ ಎಂಜಿನ್ ಮೂಲಕ ರೋಗಾಣು, ತೀವ್ರತೆ ಮತ್ತು ಚಿಕಿತ್ಸಾ ವಿಧಾನಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ.'
                    : 'Classifying fungal/bacterial symptoms, computing necrotic surface ratio, and preparing organic and chemical prescription.'}
                </p>
              </div>
            )}

            {!loading && diagnosis && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                
                {/* Header Banner */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      {t('diagnosis_result_title')}
                    </span>
                    <h2 className="text-2xl font-black text-slate-900 mt-0.5">
                      {diagnosis.crop} - {diagnosis.diseaseName}
                    </h2>
                  </div>
                  <div>
                    {getSeverityBadge(diagnosis.severity, diagnosis.isHealthy)}
                  </div>
                </div>

                {/* Status Hero Card */}
                <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                  diagnosis.isHealthy
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-amber-50 border-amber-200'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                      diagnosis.isHealthy ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                    }`}>
                      {diagnosis.isHealthy ? <Check className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900">
                        {diagnosis.isHealthy ? t('healthy_badge') : t('crop_disease_detected')}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        <span className="font-bold">{t('pathogen_label')}:</span> {diagnosis.pathogen || 'None'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      {t('confidence_score')}
                    </span>
                    <span className="text-lg font-black text-slate-900">
                      {diagnosis.confidence}%
                    </span>
                  </div>
                </div>

                {/* Spectral Foliage Metrics */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-farm-600" />
                    <span>{t('metrics_foliage')}</span>
                  </h3>
                  <div className="space-y-3">
                    {/* Green tissue */}
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>{t('green_tissue')}</span>
                        <span className="text-emerald-700">{diagnosis.metrics?.greenTissuePercent}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${diagnosis.metrics?.greenTissuePercent || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Necrotic Lesion */}
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>{t('necrotic_lesions')}</span>
                        <span className="text-red-700">{diagnosis.metrics?.necroticLesionPercent}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-red-500 h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${diagnosis.metrics?.necroticLesionPercent || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Chlorosis */}
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>{t('chlorosis')}</span>
                        <span className="text-amber-700">{diagnosis.metrics?.chlorosisPercent}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-amber-400 h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${diagnosis.metrics?.chlorosisPercent || 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Symptoms & Causes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      {t('symptoms_label')}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {diagnosis.symptoms || (lang === 'kn' ? 'ಯಾವುದೇ ಅಸಹಜ ರೋಗಲಕ್ಷಣಗಳಿಲ್ಲ.' : 'No visible pathogenic lesions.')}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      {t('causes_label')}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {diagnosis.causes || (lang === 'kn' ? 'ಅನುಕೂಲಕರ ಕೃಷಿ ವಾತಾವರಣ.' : 'Optimal agronomic environment.')}
                    </p>
                  </div>
                </div>

                {/* Treatment Protocols Tab Navigation */}
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                    {t('view_treatment')}
                  </h3>

                  <div className="flex rounded-xl bg-slate-100 p-1 mb-4 gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('organic')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        activeTab === 'organic'
                          ? 'bg-white text-emerald-800 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t('tab_organic')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('chemical')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        activeTab === 'chemical'
                          ? 'bg-white text-blue-800 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t('tab_chemical')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('preventive')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        activeTab === 'preventive'
                          ? 'bg-white text-purple-800 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t('tab_preventive')}
                    </button>
                  </div>

                  {/* Tab Content Display */}
                  <div className="p-5 rounded-2xl border bg-slate-50 border-slate-200 text-xs sm:text-sm leading-relaxed text-slate-800 font-medium min-h-[90px] flex items-center">
                    {activeTab === 'organic' && (
                      <div>
                        <span className="font-bold text-emerald-700 block mb-1">
                          {lang === 'kn' ? 'ಜೈವಿಕ ಹಾಗೂ ಸಾವಯವ ಸಲಹೆ:' : 'Organic Recommendation:'}
                        </span>
                        {diagnosis.treatment?.organic || (lang === 'kn' ? 'ಯಾವುದೇ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯವಿಲ್ಲ.' : 'Standard crop maintenance only.')}
                      </div>
                    )}
                    {activeTab === 'chemical' && (
                      <div>
                        <span className="font-bold text-blue-700 block mb-1">
                          {lang === 'kn' ? 'ವೈಜ್ಞಾನಿಕ ರಾಸಾಯನಿಕ ಔಷಧ ಹಾಗೂ ಪ್ರಮಾಣ:' : 'Chemical Ingredient & Precise Dosage:'}
                        </span>
                        {diagnosis.treatment?.chemical || (lang === 'kn' ? 'ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಅಗತ್ಯವಿಲ್ಲ.' : 'No chemical spraying required.')}
                      </div>
                    )}
                    {activeTab === 'preventive' && (
                      <div>
                        <span className="font-bold text-purple-700 block mb-1">
                          {lang === 'kn' ? 'ದೀರ್ಘಕಾಲೀನ ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು:' : 'Long-Term Cultural Prevention:'}
                        </span>
                        {diagnosis.treatment?.preventive || (lang === 'kn' ? 'ನಿಯಮಿತ ಬೆಳೆ ಪರಿಶೀಲನೆ ಮುಂದುವರಿಸಿ.' : 'Continue routine field sanitation.')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Info & Action */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <span>
                    {lang === 'kn' ? 'ರೋಗ ನಿರ್ಣಯ ಮೂಲ:' : 'Diagnosis Engine:'} {diagnosis.diagnosisSource}
                  </span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-all"
                  >
                    {t('btn_new_scan')}
                  </button>
                </div>

              </div>
            )}

            {!loading && !diagnosis && (
              <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                  <Leaf className="w-8 h-8 text-farm-600" />
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  {lang === 'kn' ? 'ರೋಗ ತಪಾಸಣೆ ಸಿದ್ಧವಾಗಿದೆ' : 'Ready for Leaf Diagnosis'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                  {lang === 'kn'
                    ? 'ಎಡಭಾಗದಲ್ಲಿ ರೋಗಪೀಡಿತ ಬೆಳೆಯ ಎಲೆಯ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಡ್ರ್ಯಾಗ್ & ಡ್ರಾಪ್ ಮಾಡಿ "AI ರೋಗ ಪತ್ತೆ ಚಾಲನೆ ಮಾಡಿ" ಕ್ಲಿಕ್ ಮಾಡಿ.'
                    : 'Upload or drop a crop leaf photo on the left and select the crop species to run an instant pathology evaluation.'}
                </p>
              </div>
            )}

          </div>

        </div>

        {/* SCAN HISTORY SECTION */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-farm-600" />
                <span>{t('recent_scans')}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'kn' ? 'ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಉಳಿಸಲಾದ ಹಿಂದಿನ ರೋಗ ತಪಾಸಣೆಗಳು' : 'Historical leaf diagnostic records saved to your account'}
              </p>
            </div>
            <button
              type="button"
              onClick={fetchHistory}
              disabled={loadingHistory}
              className="text-xs font-bold text-slate-500 hover:text-farm-600 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
              <span>{lang === 'kn' ? 'ನವೀಕರಿಸಿ' : 'Refresh'}</span>
            </button>
          </div>

          {loadingHistory && (
            <div className="py-8 text-center text-xs text-slate-400 font-semibold">
              {lang === 'kn' ? 'ಇತಿಹಾಸ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Loading scan history...'}
            </div>
          )}

          {!loadingHistory && history.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400 font-semibold">
              {t('no_scans_yet')}
            </div>
          )}

          {!loadingHistory && history.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {history.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setDiagnosis(item)}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-amber-50/50 border border-slate-200 hover:border-amber-300 transition-all cursor-pointer group flex gap-3.5 items-center"
                >
                  <div className="w-16 h-16 rounded-xl bg-slate-900 shrink-0 overflow-hidden border border-slate-200">
                    <img
                      src={item.imageUrl}
                      alt={item.crop}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-extrabold text-slate-900 truncate">
                        {item.crop}
                      </span>
                      {getSeverityBadge(item.severity, item.isHealthy)}
                    </div>
                    <p className="text-xs font-bold text-amber-700 truncate">
                      {item.diseaseName}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </SmartFarmingLayout>
  );
};
