/**
 * Shared Karnataka Regional Soil Profiles & Agronomic Validation Bounds
 * Strictly restricted to the 9 supported Karnataka districts:
 * Chikkaballapura, Udupi, Dakshina Kannada (Mangaluru), Kodagu,
 * Bengaluru Rural, Bengaluru Urban, Shivamogga, Mysuru, Mandya.
 */

const ZONE_RANGES = {
  coastalLaterite: {
    ph: { min: 4.5, max: 6.8 },
    nitrogen: { min: 60, max: 650 },
    phosphorus: { min: 5, max: 140 },
    potassium: { min: 40, max: 550 },
    organicCarbon: { min: 0.2, max: 3.0 }
  },
  malnadForest: {
    ph: { min: 4.5, max: 7.2 },
    nitrogen: { min: 70, max: 700 },
    phosphorus: { min: 5, max: 150 },
    potassium: { min: 40, max: 550 },
    organicCarbon: { min: 0.2, max: 3.5 }
  },
  southRedLoam: {
    ph: { min: 5.5, max: 8.2 },
    nitrogen: { min: 40, max: 600 },
    phosphorus: { min: 5, max: 160 },
    potassium: { min: 40, max: 650 },
    organicCarbon: { min: 0.15, max: 2.2 }
  }
};

export const DISTRICT_SOIL_PROFILES = {
  'Chikkaballapura': { nitrogen: 210, phosphorus: 32, potassium: 240, ph: 6.5, organicCarbon: 0.52, ranges: ZONE_RANGES.southRedLoam },
  'Udupi': { nitrogen: 280, phosphorus: 24, potassium: 180, ph: 5.6, organicCarbon: 0.85, ranges: ZONE_RANGES.coastalLaterite },
  'Dakshina Kannada': { nitrogen: 270, phosphorus: 26, potassium: 190, ph: 5.5, organicCarbon: 0.82, ranges: ZONE_RANGES.coastalLaterite },
  'Kodagu': { nitrogen: 290, phosphorus: 30, potassium: 195, ph: 5.4, organicCarbon: 1.10, ranges: ZONE_RANGES.malnadForest },
  'Bengaluru Rural': { nitrogen: 215, phosphorus: 36, potassium: 235, ph: 6.6, organicCarbon: 0.54, ranges: ZONE_RANGES.southRedLoam },
  'Bengaluru Urban': { nitrogen: 220, phosphorus: 38, potassium: 230, ph: 6.7, organicCarbon: 0.58, ranges: ZONE_RANGES.southRedLoam },
  'Shivamogga': { nitrogen: 260, phosphorus: 38, potassium: 210, ph: 6.0, organicCarbon: 0.75, ranges: ZONE_RANGES.malnadForest },
  'Mysuru': { nitrogen: 230, phosphorus: 40, potassium: 230, ph: 7.0, organicCarbon: 0.62, ranges: { ...ZONE_RANGES.southRedLoam, ph: { min: 5.8, max: 8.4 } } },
  'Mandya': { nitrogen: 240, phosphorus: 45, potassium: 220, ph: 7.1, organicCarbon: 0.65, ranges: { ...ZONE_RANGES.southRedLoam, ph: { min: 5.8, max: 8.4 } } }
};

export const KARNATAKA_DISTRICTS_LIST = Object.keys(DISTRICT_SOIL_PROFILES);

export const DISTRICT_DISPLAY_LABELS = {
  'Chikkaballapura': 'Chikkaballapura',
  'Udupi': 'Udupi',
  'Dakshina Kannada': 'Mangaluru (Dakshina Kannada)',
  'Kodagu': 'Kodagu',
  'Bengaluru Rural': 'Bengaluru Rural',
  'Bengaluru Urban': 'Bengaluru Urban',
  'Shivamogga': 'Shivamogga',
  'Mysuru': 'Mysuru',
  'Mandya': 'Mandya'
};

export const formatDistrictDisplay = (district, lang, translateDistrict) => {
  if (lang === 'kn' && translateDistrict) {
    return translateDistrict(district);
  }
  return DISTRICT_DISPLAY_LABELS[district] || district;
};

export const normalizeSupportedDistrict = (dInput) => {
  if (!dInput) return 'Chikkaballapura';
  const clean = dInput.trim().toLowerCase();
  if (clean.includes('chikkaballapur') || clean.includes('chikballapur') || clean.includes('chickaballapur')) return 'Chikkaballapura';
  if (clean.includes('udupi') || clean.includes('udipi')) return 'Udupi';
  if (clean.includes('dakshina kannada') || clean.includes('mangalor') || clean.includes('mangalur') || clean.includes('manglore')) return 'Dakshina Kannada';
  if (clean.includes('kodagu') || clean.includes('coorg')) return 'Kodagu';
  if (clean.includes('bengaluru rural') || clean.includes('bangalore rural') || clean.includes('bengluru rural')) return 'Bengaluru Rural';
  if (clean.includes('bengaluru urban') || clean.includes('bangalore urban') || clean.includes('bengluru urban') || clean === 'bengaluru' || clean === 'bangalore') return 'Bengaluru Urban';
  if (clean.includes('shivamogga') || clean.includes('shimoga') || clean.includes('shivmogga')) return 'Shivamogga';
  if (clean.includes('mysuru') || clean.includes('mysore')) return 'Mysuru';
  if (clean.includes('mandya') || clean.includes('manday')) return 'Mandya';
  const exact = KARNATAKA_DISTRICTS_LIST.find(d => d.toLowerCase() === clean);
  return exact || 'Chikkaballapura';
};

const FIELD_ALIAS = {
  N: 'nitrogen', P: 'phosphorus', K: 'potassium',
  nitrogen: 'nitrogen', phosphorus: 'phosphorus', potassium: 'potassium',
  ph: 'ph', organicCarbon: 'organicCarbon'
};

const MICRONUTRIENT_BOUNDS = {
  sulphur: { min: 0, max: 300, unit: 'ppm' },
  zinc: { min: 0, max: 30, unit: 'ppm' },
  iron: { min: 0, max: 120, unit: 'ppm' },
  boron: { min: 0, max: 15, unit: 'ppm' },
  calcium: { min: 0, max: 10000, unit: 'mg/kg' },
  magnesium: { min: 0, max: 5000, unit: 'mg/kg' }
};

export const getRegionalSoilDefaults = (district = 'Chikkaballapura') => {
  const canonical = normalizeSupportedDistrict(district);
  return DISTRICT_SOIL_PROFILES[canonical] || DISTRICT_SOIL_PROFILES['Chikkaballapura'];
};

export const validateSoilFieldForRegion = (fieldKey, rawVal, district = 'Chikkaballapura', lang = 'en') => {
  if (rawVal === '' || rawVal === null || rawVal === undefined) return null;

  const canonicalField = FIELD_ALIAS[fieldKey] || fieldKey;
  const num = Number(rawVal);
  if (isNaN(num)) {
    return lang === 'kn' ? `ಅಮಾನ್ಯ ಸಂಖ್ಯೆ (${rawVal}).` : `Invalid numeric value (${rawVal}).`;
  }

  const normDist = normalizeSupportedDistrict(district);
  const profile = getRegionalSoilDefaults(normDist);
  const range = profile.ranges[canonicalField];

  const labelsEn = {
    nitrogen: 'Nitrogen (N)', phosphorus: 'Phosphorus (P)', potassium: 'Potassium (K)',
    ph: 'pH', organicCarbon: 'Organic Carbon (OC)',
    sulphur: 'Sulphur (S)', zinc: 'Zinc (Zn)', iron: 'Iron (Fe)',
    boron: 'Boron (B)', calcium: 'Calcium (Ca)', magnesium: 'Magnesium (Mg)'
  };
  const labelsKn = {
    nitrogen: 'ಸಾರಜನಕ (N)', phosphorus: 'ರಂಜಕ (P)', potassium: 'ಪೊಟ್ಯಾಷಿಯಂ (K)',
    ph: 'ಮಣ್ಣಿನ pH', organicCarbon: 'ಸಾವಯವ ಇಂಗಾಲ (OC)',
    sulphur: 'ಗಂಧಕ (S)', zinc: 'ಸತು (Zn)', iron: 'ಕಬ್ಬಿಣ (Fe)',
    boron: 'ಬೋರಾನ್ (B)', calcium: 'ಕ್ಯಾಲ್ಸಿಯಂ (Ca)', magnesium: 'ಮೆಗ್ನೀಷಿಯಂ (Mg)'
  };
  const unitMap = { nitrogen: 'kg/ha', phosphorus: 'kg/ha', potassium: 'kg/ha', ph: '', organicCarbon: '%' };

  if (canonicalField === 'ph') {
    if (num < 2.5 || num > 12.0 || num < range.min || num > range.max) {
      return lang === 'kn'
        ? `${normDist} ಪ್ರದೇಶಕ್ಕೆ ಅಮಾನ್ಯ pH (${num}). ನಿರೀಕ್ಷಿತ ವ್ಯಾಪ್ತಿ: ${range.min} – ${range.max} (ಅಂದಾಜು: ${profile.ph}).`
        : `Invalid pH (${num}) for ${normDist} region. Typical range is ${range.min} – ${range.max} (estimated: ${profile.ph}).`;
    }
    return null;
  }

  if (range) {
    if (num < range.min || num > range.max) {
      const unit = unitMap[canonicalField] ? ` ${unitMap[canonicalField]}` : '';
      return lang === 'kn'
        ? `${normDist} ಪ್ರದೇಶಕ್ಕೆ ಅಮಾನ್ಯ ${labelsKn[canonicalField]} (${num}${unit}). ನಿರೀಕ್ಷಿತ ವ್ಯಾಪ್ತಿ: ${range.min} – ${range.max}${unit}.`
        : `Invalid ${labelsEn[canonicalField]} (${num}${unit}) for ${normDist} region. Typical range is ${range.min} – ${range.max}${unit} (estimated: ${profile[canonicalField]}${unit}).`;
    }
    return null;
  }

  const micro = MICRONUTRIENT_BOUNDS[canonicalField];
  if (micro && (num < micro.min || num > micro.max)) {
    return lang === 'kn'
      ? `ಅಮಾನ್ಯ ${labelsKn[canonicalField] || canonicalField} (${num} ${micro.unit}). ಮಿತಿ: ${micro.min} – ${micro.max} ${micro.unit}.`
      : `Invalid ${labelsEn[canonicalField] || canonicalField} (${num} ${micro.unit}). Expected range is ${micro.min} – ${micro.max} ${micro.unit}.`;
  }

  return null;
};

export const validateAllSoilFieldsForRegion = (valuesObj, district = 'Chikkaballapura', lang = 'en') => {
  const errors = {};
  for (const [key, val] of Object.entries(valuesObj || {})) {
    const err = validateSoilFieldForRegion(key, val, district, lang);
    if (err) errors[key] = err;
  }
  return errors;
};

export const validateWeatherAgainstRegionApi = (weatherInputs = {}, liveWeather = null, district = 'Chikkaballapura', lang = 'en') => {
  const errors = {};
  const { temperature, humidity, rainfall } = weatherInputs;

  if (temperature !== '' && temperature !== null && temperature !== undefined) {
    const tVal = Number(temperature);
    if (isNaN(tVal)) {
      errors.temperature = lang === 'kn' ? 'ತಪ್ಪು ಹವಾಮಾನ: ಅಮಾನ್ಯ ತಾಪಮಾನ ಸಂಖ್ಯೆ.' : 'Wrong weather: Invalid temperature value.';
    } else if (liveWeather && liveWeather.temperature !== undefined) {
      const apiT = Number(liveWeather.temperature);
      const minT = Math.round((apiT - 7) * 10) / 10;
      const maxT = Math.round((apiT + 7) * 10) / 10;
      if (Math.abs(tVal - apiT) > 7) {
        errors.temperature = lang === 'kn'
          ? `ತಪ್ಪು ಹವಾಮಾನ: ನಮೂದಿಸಿದ ತಾಪಮಾನ (${tVal}°C) ${district} ಪ್ರದೇಶದ ನೈಜ ಹವಾಮಾನದೊಂದಿಗೆ (${apiT}°C) ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ (ವ್ಯಾಪ್ತಿ: ${minT}°C – ${maxT}°C).`
          : `Wrong weather: Entered temperature (${tVal}°C) does not match ${district} region's live Weather API value (${apiT}°C). Allowed range: ${minT}°C – ${maxT}°C.`;
      }
    } else if (tVal < -5 || tVal > 55) {
      errors.temperature = lang === 'kn'
        ? `ತಪ್ಪು ಹವಾಮಾನ: ತಾಪಮಾನ (${tVal}°C) ಅಮಾನ್ಯವಾಗಿದೆ.`
        : `Wrong weather: Temperature (${tVal}°C) is out of realistic bounds (-5°C to 55°C).`;
    }
  }

  if (humidity !== '' && humidity !== null && humidity !== undefined) {
    const hVal = Number(humidity);
    if (isNaN(hVal) || hVal < 0 || hVal > 100) {
      errors.humidity = lang === 'kn'
        ? 'ತಪ್ಪು ಹವಾಮಾನ: ಆರ್ದ್ರತೆ 0% ಮತ್ತು 100% ನಡುವೆ ಇರಬೇಕು.'
        : 'Wrong weather: Humidity must be between 0% and 100%.';
    } else if (liveWeather && liveWeather.humidity !== undefined && Math.abs(hVal - Number(liveWeather.humidity)) > 40) {
      const apiH = Number(liveWeather.humidity);
      errors.humidity = lang === 'kn'
        ? `ತಪ್ಪು ಹವಾಮಾನ: ನಮೂದಿಸಿದ ಆರ್ದ್ರತೆ (${hVal}%) ${district} ಪ್ರದೇಶದ ನೈಜ ಆರ್ದ್ರತೆಯೊಂದಿಗೆ (${apiH}%) ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.`
        : `Wrong weather: Entered humidity (${hVal}%) does not match ${district} region's live Weather API value (${apiH}%).`;
    }
  }

  if (rainfall !== '' && rainfall !== null && rainfall !== undefined) {
    const rVal = Number(rainfall);
    if (isNaN(rVal) || rVal < 0 || rVal > 5000) {
      errors.rainfall = lang === 'kn'
        ? 'ತಪ್ಪು ಹವಾಮಾನ: ಮಳೆಯ ಪ್ರಮಾಣ 0 ಮತ್ತು 5000 mm ನಡುವೆ ಇರಬೇಕು.'
        : 'Wrong weather: Rainfall must be between 0 and 5000 mm.';
    }
  }

  return errors;
};
