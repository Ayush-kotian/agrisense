import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext(null);

export const KANNADA_CROP_MAP = {
  'ragi': 'ರಾಗಿ (Ragi)',
  'maize': 'ಮೆಕ್ಕೆಜೋಳ (Maize)',
  'rice': 'ಬತ್ತ / ಅಕ್ಕಿ (Paddy/Rice)',
  'sugarcane': 'ಕಬ್ಬು (Sugarcane)',
  'tobacco': 'ತಂಬಾಕು (Tobacco)',
  'mulberry': 'ಹಿಪ್ಪಲನೇರಳೆ - ರೇಷ್ಮೆ (Mulberry)',
  'groundnut': 'ಕಡಲೆಕಾಯಿ (Groundnut)',
  'pigeonpeas': 'ತೊಗರಿ ಬೇಳೆ (Pigeonpeas/Tur)',
  'tomato': 'ಟೊಮೆಟೊ (Tomato)',
  'grapes': 'ದ್ರಾಕ್ಷಿ (Grapes)',
  'pomegranate': 'ದಾಳಿಂಬೆ (Pomegranate)',
  'mango': 'ಮಾವು (Mango)',
  'watermelon': 'ಕಲ್ಲಂಗಡಿ (Watermelon)',
  'chickpea': 'ಕಡಲೆ (Chickpea)',
  'coconut': 'ತೆಂಗಿನಕಾಯಿ (Coconut)',
  'arecanut': 'ಅಡಿಕೆ (Arecanut)',
  'cashew': 'ಗೋಡಂಬಿ (Cashew)',
  'banana': 'ಬಾಳೆಹಣ್ಣು (Banana)',
  'blackgram': 'ಉದ್ದಿನ ಬೇಳೆ (Blackgram)',
  'coffee': 'ಕಾಫಿ (Coffee)',
  'jute': 'ಸೆಣಬು (Jute)',
  'cotton': 'ಹತ್ತಿ (Cotton)',
  'onion': 'ಈರುಳ್ಳಿ (Onion)',
  'potato': 'ಆಲೂಗಡ್ಡೆ (Potato)',
  'muskmelon': 'ಖರ್ಬೂಜ (Muskmelon)',
  'apple': 'ಸೇಬು (Apple)',
  'orange': 'ಕಿತ್ತಳೆ (Orange)',
  'papaya': 'ಪಪ್ಪಾಯಿ (Papaya)',
  'mungbean': 'ಹೆಸರು ಬೇಳೆ (Mungbean)',
  'lentil': 'ಮಸೂರ್ ಬೇಳೆ (Lentil)',
  'kidneybeans': 'ರಾಜ್ಮಾ (Kidney Beans)',
  'mothbeans': 'ಮಟ್ಕಿ (Moth Beans)'
};

export const KANNADA_DISTRICT_MAP = {
  'chikkaballapura': 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ',
  'chikkaballapur': 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ',
  'udupi': 'ಉಡುಪಿ',
  'dharwad': 'ಧಾರವಾಡ',
  'kolar': 'ಕೋಲಾರ',
  'mandya': 'ಮಂಡ್ಯ',
  'belagavi': 'ಬೆಳಗಾವಿ',
  'shivamogga': 'ಶಿವಮೊಗ್ಗ',
  'kalaburagi': 'ಕಲಬುರಗಿ',
  'bengaluru rural': 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ',
  'bengaluru urban': 'ಬೆಂಗಳೂರು ನಗರ',
  'tumakuru': 'ತುಮಕೂರು',
  'mysuru': 'ಮೈಸೂರು',
  'hassan': 'ಹಾಸನ',
  'chitradurga': 'ಚಿತ್ರದುರ್ಗ',
  'davanagere': 'ದಾವಣಗೆರೆ',
  'kodagu': 'ಕೊಡಗು',
  'dakshina kannada': 'ಮಂಗಳೂರು (ದಕ್ಷಿಣ ಕನ್ನಡ)',
  'mangaluru': 'ಮಂಗಳೂರು (ದಕ್ಷಿಣ ಕನ್ನಡ)',
  'mangalore': 'ಮಂಗಳೂರು (ದಕ್ಷಿಣ ಕನ್ನಡ)',
  'uttara kannada': 'ಉತ್ತರ ಕನ್ನಡ',
  'vijayapura': 'ವಿಜಯಪುರ',
  'bagalkot': 'ಬಾಗಲಕೋಟೆ',
  'raichur': 'ರಾಯಚೂರು',
  'yadgir': 'ಯಾದಗಿರಿ',
  'ballari': 'ಬಳ್ಳಾರಿ',
  'koppal': 'ಕೊಪ್ಪಳ',
  'bidar': 'ಬೀದರ್',
  'gadag': 'ಗದಗ',
  'chamarajanagar': 'ಚಾಮರಾಜನಗರ',
  'vijayanagara': 'ವಿಜಯನಗರ',
  'haveri': 'ಹಾವೇರಿ',
  'chikamagaluru': 'ಚಿಕ್ಕಮಗಳೂರು',
  'ramanagara': 'ರಾಮನಗರ'
};

export const KANNADA_SOIL_TYPE_MAP = {
  'red loamy & sandy clay soil': 'ಕೆಂಪು ಲೋಮಿ ಮತ್ತು ಮರಳಿನ ಜೇಡಿಮಣ್ಣು',
  'red loamy soil': 'ಕೆಂಪು ಲೋಮಿ ಮಣ್ಣು',
  'black cotton soil': 'ಕಪ್ಪು ಹತ್ತಿ ಮಣ್ಣು (ಕರೆಯ ಮಣ್ಣು)',
  'alluvial soil': 'ಸಂಧಿ ಮಣ್ಣು / ಸಾರ್ವತ್ರಿಕ ಮಣ್ಣು',
  'laterite soil': 'ಲ್ಯಾಟರೈಟ್ / ಮುರಕಲ್ಲು ಮಣ್ಣು',
  'sandy loam': 'ಮರಳಿನ ಲೋಮ್ ಮಣ್ಣು'
};

export const KANNADA_SOIL_COLOR_MAP = {
  'red': 'ಕೆಂಪು',
  'reddish brown': 'ಕೆಂಪು ಕಂದು',
  'brown': 'ಕಂದು',
  'dark brown': 'ಗಾಢ ಕಂದು',
  'black': 'ಕಪ್ಪು',
  'yellowish brown': 'ಹಳದಿ ಕಂದು',
  'other': 'ಇತರ'
};

export const KANNADA_NAME_MAP = {
  'ram': 'ರಾಮ್',
  'rama': 'ರಾಮ',
  'ramesh': 'ರಮೇಶ್',
  'suresh': 'ಸುರೇಶ್',
  'mahesh': 'ಮಹೇಶ್',
  'rajesh': 'ರಾಜೇಶ್',
  'lokesh': 'ಲೋಕೇಶ್',
  'dinesh': 'ದಿನೇಶ್',
  'kumar': 'ಕುಮಾರ್',
  'ganesh': 'ಗಣೇಶ್',
  'ayush': 'ಆಯುಷ್',
  'manjunath': 'ಮಂಜುನಾಥ್',
  'basavaraj': 'ಬಸವರಾಜ್',
  'shivakumar': 'ಶಿವಕುಮಾರ್',
  'siddaramaiah': 'ಸಿದ್ದರಾಮಯ್ಯ',
  'gowda': 'ಗೌಡ',
  'patil': 'ಪಾಟೀಲ್',
  'farmer': 'ರೈತರೇ',
  'user': 'ಬಳಕೆದಾರರೇ',
  'vijay': 'ವಿಜಯ್',
  'anand': 'ಆನಂದ್',
  'prabhu': 'ಪ್ರಭು',
  'rahul': 'ರಾಹುಲ್',
  'rohit': 'ರೋಹಿತ್',
  'sachin': 'ಸಚಿನ್',
  'prakash': 'ಪ್ರಕಾಶ್',
  'chandra': 'ಚಂದ್ರ',
  'krishna': 'ಕೃಷ್ಣ',
  'venkatesh': 'ವೆಂಕಟೇಶ್',
  'nagaraj': 'ನಾಗರಾಜ್',
  'hanumanth': 'ಹನುಮಂತ',
  'veerabhadra': 'ವೀರಭದ್ರ'
};

// Phonetic fallback transliterator for English names to Kannada script
const phoneticToKannada = (str) => {
  if (!str) return '';
  const key = str.toLowerCase().trim();
  if (KANNADA_NAME_MAP[key]) return KANNADA_NAME_MAP[key];

  let res = '';
  let i = 0;
  while (i < key.length) {
    if (i + 1 < key.length) {
      const sub2 = key.substring(i, i + 2);
      if (sub2 === 'sh') { res += 'ಶ್'; i += 2; continue; }
      if (sub2 === 'th') { res += 'ತ್'; i += 2; continue; }
      if (sub2 === 'ch') { res += 'ಚ್'; i += 2; continue; }
      if (sub2 === 'gh') { res += 'ಘ್'; i += 2; continue; }
      if (sub2 === 'kh') { res += 'ಖ್'; i += 2; continue; }
      if (sub2 === 'dh') { res += 'ಧ್'; i += 2; continue; }
      if (sub2 === 'bh') { res += 'ಭ್'; i += 2; continue; }
      if (sub2 === 'ph') { res += 'ಫ್'; i += 2; continue; }
      if (sub2 === 'aa') { res += 'ಆ'; i += 2; continue; }
      if (sub2 === 'ee') { res += 'ಈ'; i += 2; continue; }
      if (sub2 === 'oo') { res += 'ಊ'; i += 2; continue; }
    }
    const c = key[i];
    if (c === 'r') res += (i === 0 ? 'ರಾ' : 'ರ್');
    else if (c === 'a') res += (i === 0 ? 'ಆ' : 'ಾ');
    else if (c === 'm') res += 'ಮ್';
    else if (c === 'k') res += 'ಕ್';
    else if (c === 'g') res += 'ಗ್';
    else if (c === 's') res += 'ಸ್';
    else if (c === 'v') res += 'ವ್';
    else if (c === 'n') res += 'ನ್';
    else if (c === 'p') res += 'ಪ್';
    else if (c === 'b') res += 'ಬ್';
    else if (c === 'd') res += 'ದ್';
    else if (c === 't') res += 'ತ್';
    else if (c === 'l') res += 'ಲ್';
    else if (c === 'h') res += 'ಹ್';
    else if (c === 'y') res += 'ಯ್';
    else if (c === 'i') res += (i === 0 ? 'ಇ' : 'ಿ');
    else if (c === 'u') res += (i === 0 ? 'ಉ' : 'ು');
    else if (c === 'e') res += (i === 0 ? 'ಎ' : 'ೆ');
    else if (c === 'o') res += (i === 0 ? 'ಒ' : 'ೊ');
    else res += c;
    i++;
  }
  return res;
};

const TRANSLATIONS = {
  en: {
    nav_dashboard: 'Dashboard',
    nav_soil: 'Soil Analysis',
    nav_crop: 'Crop ML',
    nav_weather: 'Weather',
    nav_market: 'Market Analysis',
    nav_profit: 'Profit Matrix',
    nav_irrigation: 'Irrigation Advice',
    nav_history: 'Analysis History',
    nav_disease: 'Crop Disease AI',
    nav_profile: 'Farmer Profile',
    nav_settings: 'Settings',
    nav_modules: 'Module Selection',
    nav_logout: 'Logout Account',
    
    // Dashboard
    district_selector: 'District Location Selector:',
    welcome_back: 'Welcome back,',
    dashboard_subtitle: 'Smart Farming Dashboard tuned specifically for',
    upload_soil_btn: 'Upload Soil Lab Report',
    quick_actions: 'Quick Actions',
    quick_soil: 'Upload Soil Report',
    quick_crop: 'Crop Recommendation',
    quick_market: 'Market Prices',
    quick_profit: 'Profit Matrix',
    quick_irrigation: 'Irrigation Advice',
    quick_history: 'Saved History',
    soil_profile_header: 'SOIL PROFILE',
    soil_profile_for: 'Soil Profile for',
    measured_lab: '✓ Measured (Lab Report)',
    estimated_location: 'Estimated from Location Data',
    change_soil_color: 'Change Soil Color',
    soil_type: 'Soil Type',
    soil_color: 'Soil Color',
    geospatial_dataset: 'Geospatial Dataset',
    source_label: 'Source:',
    user_selected: 'User Selected',
    lab_report: 'Lab Report',
    location_estimate: 'Location Estimate',
    live_weather: 'Live Weather',
    view_7day_forecast: 'View 7-day forecast',
    top_ml_recommendation: 'Top ML Recommendation',
    agronomic_fit: 'AGRONOMIC FIT',
    view_all_ranked: 'View All Ranked Crops',
    saved_analysis_sessions: 'Your Saved Analysis Sessions',
    user_isolated_history: 'User-isolated historical decision records',
    view_all_history: 'View all history',
    top_crop: 'Top Crop:',
    location: 'Location:',
    view_report: 'View Report',

    // Crop Recommendation Page
    page_title_crop: 'Data-Driven Crop Recommendation',
    page_subtitle_crop: 'Combining regional historical crop data (Stage 1) with farm-specific soil & weather compatibility (Stage 2)',
    district_label: 'District',
    data_source_label: 'Data Source',
    lab_report_badge: 'Verified Lab Report',
    custom_override_badge: 'User Custom Override',
    estimated_badge: 'Location Profile Estimated',
    field_parameters: 'Farmer Field & Soil Parameters',
    label_nitrogen: 'Nitrogen (N)',
    label_phosphorus: 'Phosphorus (P)',
    label_potassium: 'Potassium (K)',
    label_ph: 'Soil pH',
    label_temp: 'Temp (°C)',
    label_humidity: 'Humidity (%)',
    label_rainfall: 'Rainfall (mm)',
    btn_recalculate: 'Recalculate Recommendations',
    insights_header: 'Agronomic Field Insights',
    stage1_title: 'Stage 1: Commonly Grown in Region',
    stage1_subtitle: 'Based on Govt of Karnataka Historical Agricultural Area Data',
    stage2_title: 'Stage 2: Recommended for Your Farm (Soil & Weather Fit)',
    stage2_subtitle: 'Ranked by multi-factor agronomic compatibility (N, P, K, pH, climate, and APMC rates)',
    highly_recommended: 'Highly Recommended',
    suitable: 'Suitable',
    moderately_suitable: 'Moderately Suitable',
    regional_area_label: 'Regional Area',
    compatibility_score: 'Compatibility Score',
    mandi_price_label: 'AGMARKNET Mandi Price',
    per_quintal: '/ Quintal',
    grown_in_district: 'Grown in',
    btn_xai: 'XAI Feature Attributions',
    btn_profit: 'Profit & Yield Prediction',

    // Farmer Profile
    farmer_account_details: 'Farmer Account Details',
    profile_title: 'Farmer Profile & Location',
    profile_subtitle: 'Location and soil preferences used for location-based weather, mandi rates, and crop prediction ML',
    full_name: 'Full Name',
    phone_number: 'Phone Number',
    state: 'State',
    karnataka_district: 'Karnataka District',
    village_taluk: 'Village / Taluk',
    farm_area_hectares: 'Farm Area (Hectares)',
    soil_type_label: 'Soil Type',
    soil_color_override: 'Soil Color (Manual Override)',
    save_profile_changes: 'Save Profile Changes',
    profile_saved_success: 'Profile and location preferences updated successfully.',

    // Weather
    weather_title: 'Real-Time Weather & Forecast',
    weather_subtitle: 'Local climate conditions and 7-day forecast for optimal farming decisions',

    // Market
    market_title: 'APMC Mandi Price Intelligence',
    market_subtitle: 'Real-time price trends and APMC market rate comparison across Karnataka districts',

    // Profit
    profit_title: 'Profit & Yield Matrix',
    profit_subtitle: 'Calculate expected yield, cultivation costs, and net returns per acre based on APMC mandi rates',

    // Irrigation
    irrigation_title: 'Precision Irrigation Advisory',
    irrigation_subtitle: 'Soil moisture management and crop water requirements based on local weather data',

    // History
    history_title: 'Saved Analysis History',
    history_subtitle: 'Historical records of your soil tests, crop recommendations, and decisions',

    // Settings
    settings_title: 'Account Settings',

    // Crop Disease Diagnostic Suite
    disease_title: 'AI Crop Pest & Disease Diagnostic Suite',
    disease_subtitle: 'Upload high-resolution crop leaf photos for real-time pathology diagnosis, infection severity assessment, and actionable organic & chemical treatment plans.',
    upload_leaf_title: 'Upload Crop Leaf Photo',
    upload_leaf_drag: 'Drag & drop leaf photo here, or click to browse',
    upload_leaf_formats: 'Supports JPG, PNG, WEBP (Max 15MB)',
    crop_hint_label: 'Crop Species (Optional Hint)',
    crop_hint_placeholder: 'Auto-Detect or Select Crop',
    btn_diagnose: 'Run AI Disease Diagnosis',
    btn_diagnosing: 'Scanning Foliage & Diagnosing...',
    diagnosis_result_title: 'Pathological Diagnostic Report',
    severity_label: 'Infection Severity',
    confidence_score: 'AI Confidence',
    pathogen_label: 'Causal Pathogen',
    metrics_foliage: 'Spectral Foliage Analysis',
    green_tissue: 'Healthy Green Tissue',
    necrotic_lesions: 'Necrotic Lesions / Dead Area',
    chlorosis: 'Chlorosis / Yellowing',
    tab_organic: '🌿 Organic & Bio Remedies',
    tab_chemical: '🧪 Chemical Treatment & Dosage',
    tab_preventive: '🛡️ Preventive Farm Practices',
    symptoms_label: 'Observable Symptoms',
    causes_label: 'Favorable Conditions & Causes',
    recent_scans: 'Recent Diagnostic History',
    no_scans_yet: 'No recent disease scans recorded yet.',
    view_treatment: 'View Full Treatment Protocol',
    healthy_badge: 'Crop Healthy - No Disease',
    clear_photo_tip: 'For best results, upload a clear, focused close-up of the leaf showing both infected and surrounding tissue.',
    crop_disease_detected: 'Crop Disease Detected',
    btn_new_scan: 'Scan Another Leaf',

    lang_select: 'Language / ಭಾಷೆ'
  },
  kn: {
    nav_dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    nav_soil: 'ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ',
    nav_crop: 'ಬೆಳೆ ಶಿಫಾರಸು (Crop ML)',
    nav_weather: 'ಹವಾಮಾನ',
    nav_market: 'ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ',
    nav_profit: 'ಲಾಭದ ಲೆಕ್ಕಾಚಾರ',
    nav_irrigation: 'ನೀರಾವರಿ ಸಲಹೆ',
    nav_history: 'ವಿಶ್ಲೇಷಣೆ ಇತಿಹಾಸ',
    nav_disease: 'ಬೆಳೆ ರೋಗ ಪತ್ತೆ (Disease AI)',
    nav_profile: 'ರೈತರ ಪ್ರೊಫೈಲ್',
    nav_settings: 'ಸಂಯೋಜನೆಗಳು',
    nav_modules: 'ಮಾಡ್ಯೂಲ್ ಆಯ್ಕೆ',
    nav_logout: 'ಖಾತೆಯಿಂದ ಹೊರಬನ್ನಿ',

    // Dashboard
    district_selector: 'ಜಿಲ್ಲಾ ಸ್ಥಳ ಆಯ್ಕೆ:',
    welcome_back: 'ಮತ್ತೆ ಸ್ವಾಗತ,',
    dashboard_subtitle: 'ನಿಮ್ಮ ಕೃಷಿಗೆ ವಿಶೇಷವಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ಸ್ಮಾರ್ಟ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್:',
    upload_soil_btn: 'ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವರದಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    quick_actions: 'ತ್ವರಿತ ಕ್ರಿಯೆಗಳು',
    quick_soil: 'ಮಣ್ಣಿನ ವರದಿ ಅಪ್‌ಲೋಡ್',
    quick_crop: 'ಬೆಳೆ ಶಿಫಾರಸು (ML)',
    quick_market: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    quick_profit: 'ಲಾಭದ ಲೆಕ್ಕಾಚಾರ',
    quick_irrigation: 'ನೀರಾವರಿ ಸಲಹೆ',
    quick_history: 'ಉಳಿಸಿದ ಇತಿಹಾಸ',
    soil_profile_header: 'ಮಣ್ಣಿನ ಪ್ರೊಫೈಲ್',
    soil_profile_for: 'ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವಿವರಣೆ:',
    measured_lab: '✓ ಪರಿಶೀಲಿಸಿದ ಮಣ್ಣಿನ ವರದಿ',
    estimated_location: 'ಸ್ಥಳೀಯ ಅಂದಾಜು ಮಣ್ಣಿನ ವಿವರಣೆ',
    change_soil_color: 'ಮಣ್ಣಿನ ಬಣ್ಣ ಬದಲಾಯಿಸಿ',
    soil_type: 'ಮಣ್ಣಿನ ಪ್ರಕಾರ',
    soil_color: 'ಮಣ್ಣಿನ ಬಣ್ಣ',
    geospatial_dataset: 'ಭೂಸಂಬಂಧಿ ದತ್ತಾಂಶ ಸಂಗ್ರಹ',
    source_label: 'ಮೂಲ:',
    user_selected: 'ರೈತರು ಆಯ್ಕೆ ಮಾಡಿದ್ದು',
    lab_report: 'ಪರೀಕ್ಷಾ ವರದಿ',
    location_estimate: 'ಸ್ಥಳೀಯ ಅಂದಾಜು',
    live_weather: 'ಪ್ರಸ್ತುತ ಹವಾಮಾನ',
    view_7day_forecast: '7 ದಿನಗಳ ಮುನ್ಸೂಚನೆ ವೀಕ್ಷಿಸಿ',
    top_ml_recommendation: 'ಅತ್ಯುತ್ತಮ ML ಬೆಳೆ ಶಿಫಾರಸು',
    agronomic_fit: 'ಕೃಷಿ ಹೊಂದಾಣಿಕೆ',
    view_all_ranked: 'ಎಲ್ಲಾ ಶ್ರೇಣೀಕೃತ ಬೆಳೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
    saved_analysis_sessions: 'ನಿಮ್ಮ ಉಳಿಸಿದ ವಿಶ್ಲೇಷಣೆ ಸೇಶನ್‌ಗಳು',
    user_isolated_history: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಕೃಷಿ ನಿರ್ಧಾರಗಳ ಇತಿಹಾಸ',
    view_all_history: 'ಎಲ್ಲಾ ಇತಿಹಾಸ ವೀಕ್ಷಿಸಿ',
    top_crop: 'ಅತ್ಯುತ್ತಮ ಬೆಳೆ:',
    location: 'ಸ್ಥಳ:',
    view_report: 'ವರದಿ ವೀಕ್ಷಿಸಿ',

    // Crop Recommendation Page
    page_title_crop: 'ದತ್ತಾಂಶ ಆಧಾರಿತ ಬೆಳೆ ಶಿಫಾರಸು',
    page_subtitle_crop: 'ಪ್ರಾದೇಶಿಕ ಬೆಳೆ ದತ್ತಾಂಶ (ಹಂತ 1) ಹಾಗೂ ನಿಮ್ಮ ಜಮೀನಿನ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ (ಹಂತ 2)',
    district_label: 'ಜಿಲ್ಲೆ',
    data_source_label: 'ಮಾಹಿತಿ ಮೂಲ',
    lab_report_badge: 'ಪರಿಶೀಲಿಸಿದ ಮಣ್ಣಿನ ವರದಿ',
    custom_override_badge: 'ರೈತರ ಕಸ್ಟಮ್ ಬದಲಾವಣೆ',
    estimated_badge: 'ಸ್ಥಳೀಯ ಅಂದಾಜು ಮಣ್ಣಿನ ಪ್ರೊಫೈಲ್',
    field_parameters: 'ರೈತರ ಜಮೀನು ಮತ್ತು ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳು',
    label_nitrogen: 'ಸಾರಜನಕ (N)',
    label_phosphorus: 'ರಂಜಕ (P)',
    label_potassium: 'ಪೊಟ್ಯಾಷಿಯಂ (K)',
    label_ph: 'ಮಣ್ಣಿನ pH',
    label_temp: 'ತಾಪಮಾನ (°C)',
    label_humidity: 'ಆರ್ದ್ರತೆ (%)',
    label_rainfall: 'ಮಳೆ (mm)',
    btn_recalculate: 'ಮರು ಲೆಕ್ಕಾಚಾರ ಮಾಡಿ',
    insights_header: 'ಕೃಷಿ ಸಲಹೆಗಳು ಮತ್ತು ಮಣ್ಣಿನ ವಿಶ್ಲೇಷಣೆ',
    stage1_title: 'ಹಂತ 1: ಈ ಪ್ರಾಂತ್ಯದಲ್ಲಿ ಸಾಮಾನ್ಯವಾಗಿ ಬೆಳೆಯುವ ಬೆಳೆಗಳು',
    stage1_subtitle: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಕೃಷಿ ಮತ್ತು ತೋಟಗಾರಿಕೆ ಇಲಾಖೆಯ ಅಧಿಕೃತ ಅಂಕಿಅಂಶಗಳು',
    stage2_title: 'ಹಂತ 2: ನಿಮ್ಮ ಜಮೀನಿಗೆ ಅತ್ಯಂತ ಸೂಕ್ತವಾದ ಬೆಳೆಗಳು (ಮಣ್ಣು & ಹವಾಮಾನ)',
    stage2_subtitle: 'ಮಣ್ಣಿನ ಸಾರಜನಕ, ರಂಜಕ, ಪೊಟ್ಯಾಷಿಯಂ, pH ಹಾಗೂ ಸ್ಥಳೀಯ ಮಾರುಕಟ್ಟೆ ದರಗಳ ಆಧಾರದಲ್ಲಿ ಶ್ರೇಣೀಕೃತವಾಗಿದೆ',
    highly_recommended: 'ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ',
    suitable: 'ಸೂಕ್ತವಾಗಿದೆ',
    moderately_suitable: 'ಸಾಧಾರಣ ಸೂಕ್ತವಾಗಿದೆ',
    regional_area_label: 'ಪ್ರಾದೇಶಿಕ ವಿಸ್ತೀರ್ಣ',
    compatibility_score: 'ಹೊಂದಾಣಿಕೆ ಅಂಕ',
    mandi_price_label: 'ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ದರ',
    per_quintal: '/ ಕ್ವಿಂಟಾಲ್',
    grown_in_district: 'ಪ್ರಮುಖ ಬೆಳೆ',
    btn_xai: 'ವಿವರಣಾತ್ಮಕ AI ಶ್ರೇಣಿ (XAI)',
    btn_profit: 'ಲಾಭ ಮತ್ತು ಇಳುವರಿ ಅಂದಾಜು',

    // Farmer Profile
    farmer_account_details: 'ರೈತರ ಖಾತೆ ವಿವರಗಳು',
    profile_title: 'ರೈತರ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸ್ಥಳ ವಿವರಗಳು',
    profile_subtitle: 'ಹವಾಮಾನ, ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಹಾಗೂ ಬೆಳೆ ಶಿಫಾರಸಿಗಾಗಿ ನಿಮ್ಮ ಕೃಷಿ ಮಾಹಿತಿ',
    full_name: 'ಪೂರ್ಣ ಹೆಸರು',
    phone_number: 'ದೂರವಾಣಿ ಸಂಖ್ಯೆ',
    state: 'ರಾಜ್ಯ',
    karnataka_district: 'ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆ',
    village_taluk: 'ಗ್ರಾಮ / ತಾಲ್ಲೂಕು',
    farm_area_hectares: 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (ಹೆಕ್ಟೇರ್)',
    soil_type_label: 'ಮಣ್ಣಿನ ಪ್ರಕಾರ',
    soil_color_override: 'ಮಣ್ಣಿನ ಬಣ್ಣ (ಕಸ್ಟಮ್ ಆಯ್ಕೆ)',
    save_profile_changes: 'ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಉಳಿಸಿ',
    profile_saved_success: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸ್ಥಳದ ವಿವರಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',

    // Weather
    weather_title: 'ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ',
    weather_subtitle: 'ಉತ್ತಮ ಕೃಷಿ ನಿರ್ಧಾರಗಳಿಗಾಗಿ ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಮತ್ತು 7 ದಿನಗಳ ಮುನ್ಸೂಚನೆ',

    // Market
    market_title: 'ಕರ್ನಾಟಕ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳ ವಿಶ್ಲೇಷಣೆ',
    market_subtitle: 'ಜಿಲ್ಲೆಗಳಾದ್ಯಂತ ನೈಜ-ಸಮಯದ ಬೆಲೆ ಟ್ರೆಂಡ್‌ಗಳು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ದರಗಳ ಹೋಲಿಕೆ',

    // Profit
    profit_title: 'ಬೆಳೆ ಅರ್ಥಶಾಸ್ತ್ರ ಮತ್ತು ಲಾಭದ ಲೆಕ್ಕಾಚಾರ',
    profit_subtitle: 'ಪ್ರಸ್ತುತ ಎಪಿಎಂಸಿ ದರಗಳ ಆಧಾರದ ಮೇಲೆ ನಿರೀಕ್ಷಿತ ಇಳುವರಿ, ವೆಚ್ಚ ಮತ್ತು ನಿವ್ವಳ ಲಾಭದ ಲೆಕ್ಕಾಚಾರ',

    // Irrigation
    irrigation_title: 'ನಿಖರ ನೀರಾವರಿ ಸಲಹೆಗಳು',
    irrigation_subtitle: 'ಸ್ಥಳೀಯ ಹವಾಮಾನ ಆಧಾರಿತ ಮಣ್ಣಿನ ತೇವಾಂಶ ನಿರ್ವಹಣೆ ಮತ್ತು ಬೆಳೆ ನೀರಿನ ಅಗತ್ಯತೆಗಳು',

    // History
    history_title: 'ಉಳಿಸಿದ ವಿಶ್ಲೇಷಣೆ ಇತಿಹಾಸ',
    history_subtitle: 'ನಿಮ್ಮ ಮಣ್ಣಿನ ಪರೀಕ್ಷೆಗಳು, ಬೆಳೆ ಶಿಫಾರಸುಗಳು ಮತ್ತು ಕೃಷಿ ನಿರ್ಧಾರಗಳ ಇತಿಹಾಸ',

    // Settings
    settings_title: 'ಖಾತೆ ಸಂಯೋಜನೆಗಳು',

    // Crop Disease Diagnostic Suite (Kannada)
    disease_title: 'AI ಬೆಳೆ ಕೀಟ ಮತ್ತು ರೋಗ ಪತ್ತೆ ವ್ಯವಸ್ಥೆ',
    disease_subtitle: 'ನಿಖರ ರೋಗ ನಿರ್ಣಯ, ಸೋಂಕಿನ ತೀವ್ರತೆ ಮತ್ತು ಜೈವಿಕ ಹಾಗೂ ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸಾ ಕ್ರಮಗಳಿಗಾಗಿ ಬೆಳೆಯ ಎಲೆಯ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    upload_leaf_title: 'ಬೆಳೆಯ ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    upload_leaf_drag: 'ಎಲೆಯ ಫೋಟೋವನ್ನು ಇಲ್ಲಿ ಡ್ರ್ಯಾಗ್ & ಡ್ರಾಪ್ ಮಾಡಿ ಅಥವಾ ಆಯ್ಕೆ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ',
    upload_leaf_formats: 'JPG, PNG, WEBP ಬೆಂಬಲಿಸುತ್ತದೆ (ಗರಿಷ್ಠ 15MB)',
    crop_hint_label: 'ಬೆಳೆಯ ಪ್ರಕಾರ (ಐಚ್ಛಿಕ ಮಾಹಿತಿ)',
    crop_hint_placeholder: 'ಸ್ವಯಂ ಪತ್ತೆ ಅಥವಾ ಬೆಳೆ ಆಯ್ಕೆ ಮಾಡಿ',
    btn_diagnose: 'AI ರೋಗ ಪತ್ತೆ ಚಾಲನೆ ಮಾಡಿ',
    btn_diagnosing: 'ಎಲೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
    diagnosis_result_title: 'ರೋಗಶಾಸ್ತ್ರೀಯ ತಪಾಸಣಾ ವರದಿ',
    severity_label: 'ಸೋಂಕಿನ ತೀವ್ರತೆ',
    confidence_score: 'AI ನಿಖರತೆ',
    pathogen_label: 'ರೋಗಕಾರಕ ಜೀವಿ',
    metrics_foliage: 'ಎಲೆಯ ವರ್ಣಪಟಲ ವಿಶ್ಲೇಷಣೆ',
    green_tissue: 'ಆರೋಗ್ಯಕರ ಹಸಿರು ಅಂಗಾಂಶ',
    necrotic_lesions: 'ಸತ್ತ / ಕಂದು ಬಣ್ಣದ ಗಾಯಗಳು',
    chlorosis: 'ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದ ಭಾಗ (ಕ್ಲೋರೋಸಿಸ್)',
    tab_organic: '🌿 ಜೈವಿಕ ಹಾಗೂ ಸಾವಯವ ಚಿಕಿತ್ಸೆ',
    tab_chemical: '🧪 ರಾಸಾಯನಿಕ ಔಷಧ ಮತ್ತು ಪ್ರಮಾಣ',
    tab_preventive: '🛡️ ಮುನ್ನೆಚ್ಚರಿಕಾ ಕ್ರಮಗಳು',
    symptoms_label: 'ಗೋಚರಿಸುವ ರೋಗ ಲಕ್ಷಣಗಳು',
    causes_label: 'ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿಗಳು ಮತ್ತು ಕಾರಣಗಳು',
    recent_scans: 'ಇತ್ತೀಚಿನ ರೋಗ ತಪಾಸಣಾ ಇತಿಹಾಸ',
    no_scans_yet: 'ಇನ್ನೂ ಯಾವುದೇ ರೋಗ ತಪಾಸಣೆಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
    view_treatment: 'ಸಂಪೂರ್ಣ ಚಿಕಿತ್ಸಾ ವಿಧಾನ ವೀಕ್ಷಿಸಿ',
    healthy_badge: 'ಬೆಳೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ - ಯಾವುದೇ ರೋಗವಿಲ್ಲ',
    clear_photo_tip: 'ಉತ್ತಮ ಫಲಿತಾಂಶಕ್ಕಾಗಿ, ರೋಗಪೀಡಿತ ಭಾಗ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುವಂತೆ ಸಮೀಪದಿಂದ ತೆಗೆದ ಸ್ಪಷ್ಟ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    crop_disease_detected: 'ಬೆಳೆ ರೋಗ ಪತ್ತೆಯಾಗಿದೆ',
    btn_new_scan: 'ಮತ್ತೊಂದು ಎಲೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',

    lang_select: 'ಭಾಷೆ / Language'
  }
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    return localStorage.getItem('agrisense_lang') || 'en';
  });

  const setLanguage = (newLang) => {
    setLangState(newLang);
    localStorage.setItem('agrisense_lang', newLang);
  };

  const t = (key) => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS['en']?.[key] || key;
  };

  const translateName = (name) => {
    if (!name) return lang === 'kn' ? 'ರೈತರೇ' : 'Farmer';
    if (lang !== 'kn') return name;

    const cleanName = name.toLowerCase().trim();
    if (KANNADA_NAME_MAP[cleanName]) {
      return KANNADA_NAME_MAP[cleanName];
    }

    const words = name.split(' ');
    const translatedWords = words.map(w => {
      const wKey = w.toLowerCase().trim();
      return KANNADA_NAME_MAP[wKey] || phoneticToKannada(w);
    });

    return translatedWords.join(' ');
  };

  const translateCrop = (cropName) => {
    if (!cropName) return '';
    const key = cropName.toLowerCase().trim();
    if (lang === 'kn' && KANNADA_CROP_MAP[key]) {
      return KANNADA_CROP_MAP[key];
    }
    return cropName;
  };

  const translateDistrict = (districtName) => {
    if (!districtName) return '';
    const key = districtName.toLowerCase().trim();
    if (lang === 'kn' && KANNADA_DISTRICT_MAP[key]) {
      return KANNADA_DISTRICT_MAP[key];
    }
    return districtName;
  };

  const translateSoilType = (soilType) => {
    if (!soilType) return '';
    const key = soilType.toLowerCase().trim();
    if (lang === 'kn' && KANNADA_SOIL_TYPE_MAP[key]) {
      return KANNADA_SOIL_TYPE_MAP[key];
    }
    return soilType;
  };

  const translateSoilColor = (soilColor) => {
    if (!soilColor) return '';
    const key = soilColor.toLowerCase().trim();
    if (lang === 'kn' && KANNADA_SOIL_COLOR_MAP[key]) {
      return KANNADA_SOIL_COLOR_MAP[key];
    }
    return soilColor;
  };

  const translateSuitability = (tier) => {
    if (lang === 'kn') {
      if (tier === 'Highly Recommended') return TRANSLATIONS.kn.highly_recommended;
      if (tier === 'Suitable') return TRANSLATIONS.kn.suitable;
      if (tier === 'Moderately Suitable') return TRANSLATIONS.kn.moderately_suitable;
    }
    return tier;
  };

  const translateText = (text) => {
    if (!text || lang !== 'kn') return text;
    let translated = text;

    for (const [enDist, knDist] of Object.entries(KANNADA_DISTRICT_MAP)) {
      const reg = new RegExp(`\\b${enDist}\\b`, 'gi');
      translated = translated.replace(reg, knDist);
    }

    for (const [enCrop, knCrop] of Object.entries(KANNADA_CROP_MAP)) {
      const cleanKnCrop = knCrop.split(' ')[0];
      const reg = new RegExp(`\\b${enCrop}\\b`, 'gi');
      translated = translated.replace(reg, cleanKnCrop);
    }

    translated = translated
      .replace(/Regional Agro-Climatic Alignment/gi, 'ಪ್ರಾದೇಶಿಕ ಹವಾಮಾನ ಪೂರಕತೆ')
      .replace(/In ([^,]+), crops like/gi, '$1 ಜಿಲ್ಲೆಯಲ್ಲಿ')
      .replace(/have strong historical prevalence/gi, 'ಬೆಳೆಗಳು ಪ್ರಮುಖವಾಗಿ ಬೆಳೆಯಲ್ಪಡುತ್ತವೆ')
      .replace(/Farm Soil Compatibility/gi, 'ಜಮೀನಿನ ಮಣ್ಣಿನ ಹೊಂದಾಣಿಕೆ')
      .replace(/Your field's Nitrogen/gi, 'ನಿಮ್ಮ ಜಮೀನಿನ ಸಾರಜನಕ')
      .replace(/Phosphorus/gi, 'ರಂಜಕ')
      .replace(/Potassium/gi, 'ಪೊಟ್ಯಾಷಿಯಂ')
      .replace(/provide optimal conditions for/gi, 'ಬೆಳೆಗೆ ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ')
      .replace(/suitability/gi, 'ಸೂಕ್ತತೆ')
      .replace(/Resource & Climate Fit/gi, 'ಸಂಪನ್ಮೂಲ ಮತ್ತು ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ')
      .replace(/The local temperature/gi, 'ಸ್ಥಳೀಯ ತಾಪಮಾನ')
      .replace(/and rainfall/gi, 'ಮತ್ತು ಮಳೆ')
      .replace(/match the water and nutrient intake requirements for peak yield/gi, 'ಗರಿಷ್ಠ ಇಳುವರಿಗೆ ಸಂಪೂರ್ಣ ಬೆಂಬಲ ನೀಡುತ್ತದೆ');

    return translated;
  };

  return (
    <LanguageContext.Provider value={{
      lang, setLanguage, t, translateName, translateCrop, translateDistrict, translateSoilType, translateSoilColor, translateSuitability, translateText
    }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
