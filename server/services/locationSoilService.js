/**
 * Location-Based Soil Survey Service (Restricted to the 9 Supported Karnataka Districts)
 * Retrieves estimated soil profiles and valid agronomic parameter ranges
 * based on ICAR - NBSS&LUP Karnataka District Dataset.
 */

import { normalizeLocation } from './locationService.js';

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

const MICRONUTRIENT_LIMITS = {
  sulphur: { min: 0, max: 300, unit: 'ppm' },
  zinc: { min: 0, max: 30, unit: 'ppm' },
  iron: { min: 0, max: 120, unit: 'ppm' },
  boron: { min: 0, max: 15, unit: 'ppm' },
  calcium: { min: 0, max: 10000, unit: 'mg/kg' },
  magnesium: { min: 0, max: 5000, unit: 'mg/kg' },
  organicMatter: { min: 0.1, max: 6.0, unit: '%' }
};

export const KARNATAKA_SOIL_DATASET = {
  'Chikkaballapura': {
    soilType: 'Red Loamy & Sandy Clay Soil',
    soilTexture: 'Loamy Sand to Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 210, defaultP: 32, defaultK: 240, defaultPh: 6.5, organicCarbon: 0.52,
    drainage: 'Well Drained',
    ranges: ZONE_RANGES.southRedLoam,
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Udupi': {
    soilType: 'Laterite & Coastal Alluvial Soil',
    soilTexture: 'Coarse Sandy Loam',
    soilColor: 'Reddish Yellow',
    defaultN: 280, defaultP: 24, defaultK: 180, defaultPh: 5.6, organicCarbon: 0.85,
    drainage: 'Excessively to Moderately Drained',
    ranges: ZONE_RANGES.coastalLaterite,
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Dakshina Kannada': {
    soilType: 'Lateritic Red Soil',
    soilTexture: 'Sandy Loam',
    soilColor: 'Reddish Brown',
    defaultN: 270, defaultP: 26, defaultK: 190, defaultPh: 5.5, organicCarbon: 0.82,
    drainage: 'Excessively Drained',
    ranges: ZONE_RANGES.coastalLaterite,
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Kodagu': {
    soilType: 'Lateritic & Forest Soil',
    soilTexture: 'Clay Loam',
    soilColor: 'Dark Brown',
    defaultN: 290, defaultP: 30, defaultK: 195, defaultPh: 5.4, organicCarbon: 1.10,
    drainage: 'Excessively Drained',
    ranges: ZONE_RANGES.malnadForest,
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Bengaluru Rural': {
    soilType: 'Red Sandy Loam Soil',
    soilTexture: 'Sandy Loam',
    soilColor: 'Reddish Brown',
    defaultN: 215, defaultP: 36, defaultK: 235, defaultPh: 6.6, organicCarbon: 0.54,
    drainage: 'Well Drained',
    ranges: ZONE_RANGES.southRedLoam,
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Bengaluru Urban': {
    soilType: 'Red Loamy & Clayey Soil',
    soilTexture: 'Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 220, defaultP: 38, defaultK: 230, defaultPh: 6.7, organicCarbon: 0.58,
    drainage: 'Moderately Well Drained',
    ranges: ZONE_RANGES.southRedLoam,
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Shivamogga': {
    soilType: 'Red Loamy & Lateritic Soil',
    soilTexture: 'Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 260, defaultP: 38, defaultK: 210, defaultPh: 6.0, organicCarbon: 0.75,
    drainage: 'Moderately Well Drained',
    ranges: ZONE_RANGES.malnadForest,
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Mysuru': {
    soilType: 'Red Loamy & Black Soil',
    soilTexture: 'Loamy to Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 230, defaultP: 40, defaultK: 230, defaultPh: 7.0, organicCarbon: 0.62,
    drainage: 'Moderately Well Drained',
    ranges: { ...ZONE_RANGES.southRedLoam, ph: { min: 5.8, max: 8.4 } },
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Mandya': {
    soilType: 'Red Sandy & Red Loamy Soil',
    soilTexture: 'Loamy',
    soilColor: 'Reddish Brown',
    defaultN: 240, defaultP: 45, defaultK: 220, defaultPh: 7.1, organicCarbon: 0.65,
    drainage: 'Well Drained (Canal Irrigated Belt)',
    ranges: { ...ZONE_RANGES.southRedLoam, ph: { min: 5.8, max: 8.4 } },
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  }
};

export const getLocationSoilProfile = (districtInput, stateInput = 'Karnataka') => {
  const norm = normalizeLocation(districtInput || 'Chikkaballapura', stateInput);
  if (!norm.success) {
    return {
      success: false,
      error: norm.error
    };
  }

  const district = norm.district;
  const data = KARNATAKA_SOIL_DATASET[district] || KARNATAKA_SOIL_DATASET['Chikkaballapura'];

  return {
    success: true,
    location: norm,
    soilProfile: {
      soilType: { value: data.soilType, source: 'location_estimated' },
      soilTexture: { value: data.soilTexture, source: 'location_estimated' },
      soilColor: { value: data.soilColor, source: 'location_estimated' },
      nitrogen: { value: data.defaultN, unit: 'kg/ha', source: 'location_estimated' },
      phosphorus: { value: data.defaultP, unit: 'kg/ha', source: 'location_estimated' },
      potassium: { value: data.defaultK, unit: 'kg/ha', source: 'location_estimated' },
      ph: { value: data.defaultPh, source: 'location_estimated' },
      organicCarbon: { value: data.organicCarbon, unit: '%', source: 'location_estimated' },
      drainage: { value: data.drainage, source: 'location_estimated' },
      ranges: data.ranges || ZONE_RANGES.southRedLoam,
      sourceLabel: data.sourceLabel
    }
  };
};

export const validateSoilValuesForRegion = (params = {}, districtInput = 'Chikkaballapura', stateInput = 'Karnataka') => {
  const loc = getLocationSoilProfile(districtInput || 'Chikkaballapura', stateInput);
  if (!loc.success) {
    return {
      isValid: false,
      district: districtInput,
      errors: [{ field: 'district', canonicalField: 'district', message: loc.error }]
    };
  }

  const district = loc.location.district;
  const profile = loc.soilProfile || {};
  const ranges = profile.ranges || ZONE_RANGES.southRedLoam;

  const fieldAliasMap = {
    N: 'nitrogen', P: 'phosphorus', K: 'potassium',
    nitrogen: 'nitrogen', phosphorus: 'phosphorus', potassium: 'potassium',
    ph: 'ph', organicCarbon: 'organicCarbon', organicMatter: 'organicMatter',
    sulphur: 'sulphur', zinc: 'zinc', iron: 'iron', boron: 'boron', calcium: 'calcium', magnesium: 'magnesium'
  };

  const labelMap = {
    nitrogen: 'Nitrogen (N)', phosphorus: 'Phosphorus (P)', potassium: 'Potassium (K)',
    ph: 'Soil pH', organicCarbon: 'Organic Carbon (OC)', organicMatter: 'Organic Matter',
    sulphur: 'Sulphur (S)', zinc: 'Zinc (Zn)', iron: 'Iron (Fe)', boron: 'Boron (B)',
    calcium: 'Calcium (Ca)', magnesium: 'Magnesium (Mg)'
  };

  const unitMap = { nitrogen: 'kg/ha', phosphorus: 'kg/ha', potassium: 'kg/ha', ph: 'pH', organicCarbon: '%' };
  const errors = [];

  for (const [rawKey, rawVal] of Object.entries(params)) {
    if (rawVal === null || rawVal === undefined || rawVal === '') continue;

    const canonical = fieldAliasMap[rawKey];
    if (!canonical) continue;

    const num = Number(rawVal);
    if (isNaN(num)) {
      errors.push({
        field: rawKey, canonicalField: canonical, value: rawVal,
        message: `Invalid ${labelMap[canonical]}: "${rawVal}" is not a valid number.`
      });
      continue;
    }

    if (canonical === 'ph') {
      if (num < 2.5 || num > 12.0 || num < ranges.ph.min || num > ranges.ph.max) {
        errors.push({
          field: rawKey, canonicalField: 'ph', value: num,
          min: ranges.ph.min, max: ranges.ph.max, expected: profile.ph?.value,
          message: `Invalid pH (${num}) for ${district} region. Typical soil pH in ${district} (${profile.soilType?.value || 'regional soil'}) is ${ranges.ph.min} – ${ranges.ph.max} (estimated: ${profile.ph?.value}).`
        });
      }
      continue;
    }

    const regionalRange = ranges[canonical];
    if (regionalRange) {
      if (num < regionalRange.min || num > regionalRange.max) {
        const unit = unitMap[canonical] ? ` ${unitMap[canonical]}` : '';
        const est = profile[canonical]?.value;
        errors.push({
          field: rawKey, canonicalField: canonical, value: num,
          min: regionalRange.min, max: regionalRange.max, expected: est,
          message: `Invalid ${labelMap[canonical]} (${num}${unit}) for ${district} region. Typical regional limit is ${regionalRange.min} – ${regionalRange.max}${unit}${est !== undefined ? ` (estimated: ${est}${unit})` : ''}.`
        });
      }
      continue;
    }

    const microLimit = MICRONUTRIENT_LIMITS[canonical];
    if (microLimit && (num < microLimit.min || num > microLimit.max)) {
      errors.push({
        field: rawKey, canonicalField: canonical, value: num,
        min: microLimit.min, max: microLimit.max,
        message: `Invalid ${labelMap[canonical]} (${num} ${microLimit.unit}). Expected agronomic range is ${microLimit.min} – ${microLimit.max} ${microLimit.unit}.`
      });
    }
  }

  return {
    isValid: errors.length === 0,
    district,
    ranges,
    errors
  };
};
