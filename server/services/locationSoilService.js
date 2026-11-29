/**
 * Location-Based Soil Survey Service
 * Retrieves estimated soil profiles (soil type, texture, soil color, default pH, N/P/K ranges, organic carbon)
 * based on ICAR - National Bureau of Soil Survey & Land Use Planning (NBSS&LUP) Karnataka District Dataset.
 */

import { normalizeLocation } from './locationService.js';

export const KARNATAKA_SOIL_DATASET = {
  'Chikkaballapura': {
    soilType: 'Red Loamy & Sandy Clay Soil',
    soilTexture: 'Loamy Sand to Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 210, // kg/ha (Medium)
    defaultP: 32,  // kg/ha (Medium)
    defaultK: 240, // kg/ha (Medium-High)
    defaultPh: 6.5,
    organicCarbon: 0.52, // %
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Udupi': {
    soilType: 'Laterite & Coastal Alluvial Soil',
    soilTexture: 'Coarse Sandy Loam',
    soilColor: 'Reddish Yellow',
    defaultN: 280, // kg/ha
    defaultP: 24,  // kg/ha
    defaultK: 180, // kg/ha
    defaultPh: 5.6, // Acidic
    organicCarbon: 0.85,
    drainage: 'Excessively to Moderately Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Kolar': {
    soilType: 'Red Sandy Loam Soil',
    soilTexture: 'Sandy Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 200,
    defaultP: 35,
    defaultK: 250,
    defaultPh: 6.8,
    organicCarbon: 0.48,
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Bengaluru Urban': {
    soilType: 'Red Loamy & Clayey Soil',
    soilTexture: 'Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 220,
    defaultP: 38,
    defaultK: 230,
    defaultPh: 6.7,
    organicCarbon: 0.58,
    drainage: 'Moderately Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Bengaluru Rural': {
    soilType: 'Red Sandy Loam Soil',
    soilTexture: 'Sandy Loam',
    soilColor: 'Reddish Brown',
    defaultN: 215,
    defaultP: 36,
    defaultK: 235,
    defaultPh: 6.6,
    organicCarbon: 0.54,
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Mandya': {
    soilType: 'Red Sandy & Red Loamy Soil',
    soilTexture: 'Loamy',
    soilColor: 'Reddish Brown',
    defaultN: 240,
    defaultP: 45,
    defaultK: 220,
    defaultPh: 7.1,
    organicCarbon: 0.65,
    drainage: 'Well Drained (Canal Irrigated Belt)',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Mysuru': {
    soilType: 'Red Loamy & Black Soil',
    soilTexture: 'Loamy to Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 230,
    defaultP: 40,
    defaultK: 230,
    defaultPh: 7.0,
    organicCarbon: 0.62,
    drainage: 'Moderately Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Belagavi': {
    soilType: 'Deep Black Soil (Vertisols)',
    soilTexture: 'Clayey',
    soilColor: 'Dark Grey / Black',
    defaultN: 180,
    defaultP: 28,
    defaultK: 310,
    defaultPh: 7.8,
    organicCarbon: 0.60,
    drainage: 'Poorly Drained (High Water Retention)',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Kalaburagi': {
    soilType: 'Deep Black Cotton Soil',
    soilTexture: 'Heavy Clay',
    soilColor: 'Black',
    defaultN: 160,
    defaultP: 22,
    defaultK: 340,
    defaultPh: 8.1,
    organicCarbon: 0.45,
    drainage: 'Slow to Moderately Slow',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Dakshina Kannada': {
    soilType: 'Lateritic Red Soil',
    soilTexture: 'Sandy Loam',
    soilColor: 'Reddish Brown',
    defaultN: 270,
    defaultP: 26,
    defaultK: 190,
    defaultPh: 5.5,
    organicCarbon: 0.82,
    drainage: 'Excessively Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Uttara Kannada': {
    soilType: 'Laterite & Coastal Soil',
    soilTexture: 'Sandy Loam',
    soilColor: 'Reddish Brown',
    defaultN: 275,
    defaultP: 27,
    defaultK: 185,
    defaultPh: 5.7,
    organicCarbon: 0.88,
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Tumakuru': {
    soilType: 'Red Sandy Loam Soil',
    soilTexture: 'Sandy Loam',
    soilColor: 'Reddish Brown',
    defaultN: 195,
    defaultP: 30,
    defaultK: 235,
    defaultPh: 6.6,
    organicCarbon: 0.50,
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Shivamogga': {
    soilType: 'Red Loamy & Lateritic Soil',
    soilTexture: 'Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 260,
    defaultP: 38,
    defaultK: 210,
    defaultPh: 6.0,
    organicCarbon: 0.75,
    drainage: 'Moderately Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Dharwad': {
    soilType: 'Medium Black & Red Soil',
    soilTexture: 'Clay Loam',
    soilColor: 'Dark Brown',
    defaultN: 210,
    defaultP: 34,
    defaultK: 280,
    defaultPh: 7.5,
    organicCarbon: 0.58,
    drainage: 'Moderately Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Raichur': {
    soilType: 'Deep Black Cotton Soil',
    soilTexture: 'Clayey',
    soilColor: 'Black',
    defaultN: 170,
    defaultP: 25,
    defaultK: 320,
    defaultPh: 8.2,
    organicCarbon: 0.42,
    drainage: 'Slow Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Vijayapura': {
    soilType: 'Deep Black Soil',
    soilTexture: 'Clayey',
    soilColor: 'Black',
    defaultN: 175,
    defaultP: 26,
    defaultK: 330,
    defaultPh: 8.0,
    organicCarbon: 0.46,
    drainage: 'Moderately Slow',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Ballari': {
    soilType: 'Black Cotton & Red Loamy Soil',
    soilTexture: 'Clayey Loam',
    soilColor: 'Dark Brown',
    defaultN: 185,
    defaultP: 29,
    defaultK: 300,
    defaultPh: 7.9,
    organicCarbon: 0.49,
    drainage: 'Moderately Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Hassan': {
    soilType: 'Red Loamy & Laterite Soil',
    soilTexture: 'Loamy Sand',
    soilColor: 'Reddish Brown',
    defaultN: 250,
    defaultP: 36,
    defaultK: 205,
    defaultPh: 6.2,
    organicCarbon: 0.70,
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Chitradurga': {
    soilType: 'Red Sandy & Black Cotton Soil',
    soilTexture: 'Sandy Clay',
    soilColor: 'Reddish Brown',
    defaultN: 190,
    defaultP: 28,
    defaultK: 260,
    defaultPh: 7.2,
    organicCarbon: 0.47,
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  },
  'Kodagu': {
    soilType: 'Lateritic & Forest Soil',
    soilTexture: 'Clay Loam',
    soilColor: 'Dark Brown',
    defaultN: 290,
    defaultP: 30,
    defaultK: 195,
    defaultPh: 5.4,
    organicCarbon: 1.10,
    drainage: 'Excessively Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Karnataka Soil Survey)'
  }
};

export const getLocationSoilProfile = (districtInput, stateInput = 'Karnataka') => {
  const norm = normalizeLocation(districtInput, stateInput);
  if (!norm.success) {
    return {
      success: false,
      error: norm.error
    };
  }

  const district = norm.district;
  const data = KARNATAKA_SOIL_DATASET[district] || {
    soilType: 'Red Loamy Soil',
    soilTexture: 'Sandy Clay Loam',
    soilColor: 'Reddish Brown',
    defaultN: 210,
    defaultP: 32,
    defaultK: 240,
    defaultPh: 6.5,
    organicCarbon: 0.50,
    drainage: 'Well Drained',
    sourceLabel: 'Estimated from Location Data (NBSS&LUP Reference)'
  };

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
      sourceLabel: data.sourceLabel
    }
  };
};
