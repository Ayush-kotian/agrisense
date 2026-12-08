import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { uploadSoilReport, getLatestSoilReport } from '../services/soilService.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';

export const SoilUploadPage = () => {
  const { lang, t } = useLanguage();
  const [file, setFile] = useState(null);
  const [latestReport, setLatestReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const data = await getLatestSoilReport();
        if (data.hasLabReport && data.report) {
          setLatestReport(data.report);
        }
      } catch (err) {
        console.error('[Latest Soil Report Fetch Error]', err);
      }
    };
    fetchLatest();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/bmp', 'image/tiff', 'application/pdf'];
      const validExt = /\.(jpg|jpeg|png|webp|bmp|tif|tiff|pdf)$/i.test(selected.name || '');
      if (!validTypes.includes((selected.type || '').toLowerCase()) && !validExt) {
        setError(lang === 'kn' ? 'ಅಮಾನ್ಯ ಫೈಲ್ ಮಾದರಿ. ದಯವಿಟ್ಟು PDF, PNG, JPG ಅಥವಾ WEBP ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.' : 'Invalid file type. Please upload a PDF, PNG, JPG, or WEBP document.');
        setFile(null);
        return;
      }
      if (selected.size > 10 * 1024 * 1024) {
        setError(lang === 'kn' ? 'ಫೈಲ್ ಗಾತ್ರ 10MB ಮಿತಿ ಮೀರಿದೆ.' : 'File size exceeds 10MB limit.');
        setFile(null);
        return;
      }
      setError('');
      setFile(selected);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError(lang === 'kn' ? 'ದಯವಿಟ್ಟು ಮೊದಲಿಗೆ ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವರದಿಯ ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಿ.' : 'Please select a soil lab report file first.');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      setStatusMessage(lang === 'kn' ? 'ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವರದಿ ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Uploading soil laboratory report...');
      await new Promise(r => setTimeout(r, 400));

      setStatusMessage(lang === 'kn' ? 'Gemini AI ಮೂಲಕ ದಾಖಲೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...' : 'Analyzing document with Gemini Multimodal Vision AI...');
      const res = await uploadSoilReport(file);

      setStatusMessage(lang === 'kn' ? 'ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Standardizing units and validating soil parameters...');
      await new Promise(r => setTimeout(r, 400));

      const targetId = res.reportId || res.report?._id;
      if (targetId) {
        navigate(`/soil/verify/${targetId}`);
      } else {
        setError(lang === 'kn' ? 'ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ ಆದರೆ ವರದಿ ID ಲಭ್ಯವಾಗಿಲ್ಲ.' : 'Extraction completed, but report ID was not returned.');
      }
    } catch (err) {
      setError(err.response?.data?.message || (lang === 'kn' ? 'ವರದಿ ವಿಶ್ಲೇಷಣೆಯಲ್ಲಿ ದೋಷ ಸಂಭವಿಸಿದೆ.' : 'Failed to process soil report document.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SmartFarmingLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-farm-100 text-farm-800 text-xs font-bold mb-3 border border-farm-200">
            <Sparkles className="w-4 h-4 text-farm-600" />
            <span>{lang === 'kn' ? 'AI ದಾಖಲೆ ವಿಶ್ಲೇಷಣೆ ಎಂಜಿನ್' : 'AI Document Understanding Engine'}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('upload_soil_btn')}</h1>
          <p className="text-slate-600 text-sm mt-2 max-w-lg mx-auto font-medium">
            {lang === 'kn'
              ? 'ನಿಮ್ಮ ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವರದಿಯನ್ನು PDF, JPG ಅಥವಾ PNG ರೂಪದಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. Gemini AI ನಿಮ್ಮ N, P, K, pH ಮತ್ತು ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಗ್ರಹಿಸುತ್ತದೆ.'
              : 'Upload your laboratory test report in PDF, JPG, or PNG format. Our Gemini Multimodal AI automatically reads N, P, K, pH, and micronutrients.'}
          </p>
        </div>

        {/* Existing Uploaded Report Quick Link */}
        {latestReport && (
          <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    {lang === 'kn' ? 'ಇತ್ತೀಚೆಗೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ವರದಿ' : 'Latest Uploaded Report'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900 capitalize">
                    {latestReport.status || 'extracted'}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">{latestReport.fileName}</p>
              </div>
            </div>

            <button
              onClick={() => navigate(`/soil/verify/${latestReport._id}`)}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 shrink-0"
            >
              <span>{lang === 'kn' ? 'ಮೌಲ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಿ' : 'Inspect & Verify Parameters'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Upload Form Box */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="border-2 border-dashed border-slate-300 hover:border-farm-500 rounded-3xl p-8 sm:p-12 text-center transition-colors bg-slate-50 hover:bg-farm-50/40 relative">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleFileChange}
                disabled={loading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              <div className="w-16 h-16 rounded-2xl bg-farm-100 text-farm-700 flex items-center justify-center mx-auto mb-4 border border-farm-200">
                <Upload className="w-8 h-8" />
              </div>

              {file ? (
                <div>
                  <span className="text-xs font-bold text-farm-700 uppercase tracking-wider block mb-1">
                    {lang === 'kn' ? 'ಆಯ್ಕೆಯಾದ ಫೈಲ್' : 'File Selected'}
                  </span>
                  <p className="text-base font-extrabold text-slate-900">{file.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-bold text-slate-800 mb-1">
                    {lang === 'kn' ? 'ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಲು ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ' : 'Click to browse or drag & drop soil report file'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {lang === 'kn' ? 'PDF, PNG, JPG (10MB ವರೆಗೆ) ಬೆಂಬಲಿಸುತ್ತದೆ' : 'Supports PDF, PNG, JPG files up to 10MB'}
                  </p>
                </div>
              )}
            </div>

            {loading ? (
              <div className="p-6 rounded-2xl bg-farm-50 border border-farm-200 text-center space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-farm-600 mx-auto" />
                <p className="text-sm font-bold text-farm-900">{statusMessage}</p>
                <p className="text-xs text-farm-700">
                  {lang === 'kn' ? 'AI ಗ್ರಹಿಕೆ ಪೂರ್ಣಗೊಳ್ಳುವವರೆಗೆ ಕಾಯ್ದಿರಿಸಿ...' : 'Please wait while the AI extracts structured soil parameters...'}
                </p>
              </div>
            ) : (
              <button
                type="submit"
                disabled={!file}
                className="w-full py-4 px-6 rounded-2xl bg-farm-600 hover:bg-farm-700 text-white font-extrabold text-sm shadow-lg shadow-farm-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-5 h-5" />
                <span>{lang === 'kn' ? 'ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳನ್ನು ಹೊರತೆಗೆಯಿರಿ' : 'Extract Soil Report Parameters'}</span>
              </button>
            )}

          </form>
        </div>

        {/* Security & Verification Guarantee */}
        <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200/80 flex items-center gap-3 text-xs text-slate-600 font-medium">
          <ShieldCheck className="w-5 h-5 text-farm-600 shrink-0" />
          <span>
            {lang === 'kn'
              ? 'ಪರಿಶೀಲನಾ ನಿಯಮ: ಹೊರತೆಗೆದ ಪ್ರತಿಯೊಂದು ಮೌಲ್ಯವನ್ನು ಬೆಳೆ ಶಿಫಾರಸಿಗಾಗಿ ಬಳಸುವ ಮೊದಲು ನೀವು ಪರಿಶೀಲಿಸಬಹುದು ಮತ್ತು ತಿದ್ದಬಹುದು.'
              : 'Strict Verification Rule: Extracted values will be shown for your manual inspection and edits before sending to the crop prediction ML model.'}
          </span>
        </div>

      </div>
    </SmartFarmingLayout>
  );
};
