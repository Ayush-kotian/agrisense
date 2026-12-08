import React, { useState, useEffect } from 'react';
import { SmartFarmingLayout } from '../components/layout/SmartFarmingLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { updateProfile } from '../services/authService.js';
import { getDistricts } from '../services/locationService.js';
import { User, MapPin, Phone, CheckCircle2, Loader2, Save, Palette } from 'lucide-react';

export const ProfilePage = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { lang, t, translateDistrict, translateSoilColor, translateSoilType } = useLanguage();
  const [districts, setDistricts] = useState([]);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: profile?.phone || '',
    state: profile?.state || 'Karnataka',
    district: profile?.district || 'Chikkaballapura',
    village: profile?.village || '',
    farmAreaHectares: profile?.farmAreaHectares || 2.5,
    soilType: profile?.soilType || 'Red Loamy & Sandy Clay Soil',
    soilColor: profile?.soilColor || 'Reddish Brown'
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadDistricts = async () => {
      try {
        const res = await getDistricts();
        setDistricts(res.districts || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadDistricts();
  }, []);

  useEffect(() => {
    if (user || profile) {
      setFormData({
        name: user?.name || '',
        phone: profile?.phone || '',
        state: profile?.state || 'Karnataka',
        district: profile?.district || 'Chikkaballapura',
        village: profile?.village || '',
        farmAreaHectares: profile?.farmAreaHectares || 2.5,
        soilType: profile?.soilType || 'Red Loamy & Sandy Clay Soil',
        soilColor: profile?.soilColor || 'Reddish Brown'
      });
    }
  }, [user, profile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');

    try {
      await updateProfile({
        ...formData,
        soilColorSource: 'user_override',
        soilTypeSource: 'user_override'
      });
      await refreshProfile();
      setSuccess(t('profile_saved_success'));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SmartFarmingLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Title */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-farm-100 text-farm-800 text-xs font-bold mb-2 border border-farm-200">
            <User className="w-4 h-4 text-farm-600" />
            <span>{t('farmer_account_details')}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t('profile_title')}</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {t('profile_subtitle')}
          </p>
        </div>

        {success && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('full_name')}
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('phone_number')}
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="w-full px-4 py-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('state')}
                </label>
                <input
                  type="text"
                  name="state"
                  readOnly
                  value={lang === 'kn' ? 'ಕರ್ನಾಟಕ' : 'Karnataka'}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-700 bg-slate-100 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('karnataka_district')}
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500"
                >
                  {districts.map(d => (
                    <option key={d.district} value={d.district}>
                      {lang === 'kn' ? translateDistrict(d.district) : (d.displayName || d.district)} ({d.region})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('village_taluk')}
                </label>
                <input
                  type="text"
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  placeholder={lang === 'kn' ? 'ಗ್ರಾಮ / ತಾಲ್ಲೂಕು ಹೆಸರು' : 'Village name'}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('farm_area_hectares')}
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="farmAreaHectares"
                  value={formData.farmAreaHectares}
                  onChange={handleChange}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('soil_type_label')}
                </label>
                <input
                  type="text"
                  name="soilType"
                  value={formData.soilType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  {t('soil_color_override')}
                </label>
                <select
                  name="soilColor"
                  value={formData.soilColor}
                  onChange={handleChange}
                  className="w-full px-4 py-3 text-sm font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500"
                >
                  {['Red', 'Reddish Brown', 'Brown', 'Dark Brown', 'Black', 'Yellowish Brown', 'Other'].map(c => (
                    <option key={c} value={c}>{translateSoilColor(c)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3.5 rounded-2xl bg-farm-600 hover:bg-farm-700 text-white font-extrabold text-sm shadow-md transition-all flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                <span>{t('save_profile_changes')}</span>
              </button>
            </div>

          </form>
        </div>

      </div>
    </SmartFarmingLayout>
  );
};
