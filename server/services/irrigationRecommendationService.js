/**
 * Dynamic Crop & Location Specific Irrigation Recommendation Engine
 * Calculates crop water requirements, irrigation intervals, and software-estimated volume
 * based on selected District, Crop, Soil Profile, and Live Weather data.
 */

import { getRegionalCropCandidates } from './regionalCropService.js';

// Water requirement profiles per crop (ET factor, base interval days, water demand tier)
const CROP_WATER_PROFILES = {
  ragi: { etFactor: 0.65, baseIntervalDays: 7, waterTier: 'Low to Moderate', desc: 'Drought-tolerant finger millet' },
  maize: { etFactor: 0.85, baseIntervalDays: 5, waterTier: 'Moderate', desc: 'Grain crop sensitive to moisture stress at flowering' },
  groundnut: { etFactor: 0.70, baseIntervalDays: 6, waterTier: 'Low to Moderate', desc: 'Light soil oilseed requiring pegging phase moisture' },
  pigeonpeas: { etFactor: 0.60, baseIntervalDays: 8, waterTier: 'Low', desc: 'Deep-rooted drought resilient pulse' },
  mulberry: { etFactor: 0.75, baseIntervalDays: 6, waterTier: 'Moderate', desc: 'Perennial foliage crop for sericulture' },
  grapes: { etFactor: 0.80, baseIntervalDays: 4, waterTier: 'Controlled Drip', desc: 'High-value horticulture requiring regulated drip irrigation' },
  tomato: { etFactor: 0.90, baseIntervalDays: 3, waterTier: 'Moderate-High', desc: 'Shallow rooted vegetable sensitive to moisture fluctuations' },
  pomegranate: { etFactor: 0.65, baseIntervalDays: 5, waterTier: 'Controlled Drip', desc: 'Semiarid horticulture crop' },
  mango: { etFactor: 0.70, baseIntervalDays: 8, waterTier: 'Moderate', desc: 'Perennial tree crop needing deep basin watering' },
  rice: { etFactor: 1.30, baseIntervalDays: 2, waterTier: 'High (Flooded / Canal)', desc: 'High moisture grain crop requiring submerged or flooded basin' },
  coconut: { etFactor: 1.10, baseIntervalDays: 4, waterTier: 'High', desc: 'Coastal perennial plantation needing basin irrigation' },
  arecanut: { etFactor: 1.15, baseIntervalDays: 3, waterTier: 'High', desc: 'Moisture-loving garden plantation' },
  cashew: { etFactor: 0.55, baseIntervalDays: 9, waterTier: 'Low', desc: 'Hardy slope plantation' },
  banana: { etFactor: 1.25, baseIntervalDays: 2, waterTier: 'High', desc: 'Heavy water consuming fruit crop' },
  cotton: { etFactor: 0.80, baseIntervalDays: 6, waterTier: 'Moderate', desc: 'Black soil fiber crop' },
  chickpea: { etFactor: 0.55, baseIntervalDays: 9, waterTier: 'Low', desc: 'Residual moisture rabi pulse' },
  coffee: { etFactor: 0.85, baseIntervalDays: 5, waterTier: 'Moderate-High', desc: 'Highland estate plantation' }
};

export const calculateIrrigationRecommendation = (cropName, soilData, weatherData, district = 'Chikkaballapura', state = 'Karnataka') => {
  const rainfall = Number(weatherData.rainfall || 100);
  const temp = Number(weatherData.temperature || 26);
  const humidity = Number(weatherData.humidity || 65);
  const normCrop = (cropName || 'ragi').toLowerCase().trim();

  // Retrieve regional crop list for district
  const regionalData = getRegionalCropCandidates(district, state);
  const regionalCrops = regionalData.primaryRegionalCrops.map(c => ({
    crop: c.crop,
    displayName: c.crop.charAt(0).toUpperCase() + c.crop.slice(1),
    category: c.category
  }));

  const profile = CROP_WATER_PROFILES[normCrop] || {
    etFactor: 0.75,
    baseIntervalDays: 5,
    waterTier: 'Moderate',
    desc: 'General agricultural crop'
  };

  // Adjust irrigation interval based on temperature and recent rainfall
  let adjustedIntervalDays = profile.baseIntervalDays;
  if (temp > 32) adjustedIntervalDays = Math.max(1, adjustedIntervalDays - 1);
  if (humidity < 45) adjustedIntervalDays = Math.max(1, adjustedIntervalDays - 1);

  // If recent rainfall exceeds threshold, delay irrigation
  let actionRecommendation = '';
  let waterRequirementStatus = profile.waterTier;
  let estimatedLitersPerHectareDay = Math.round(profile.etFactor * 25000);

  if (rainfall >= 150) {
    adjustedIntervalDays += 4;
    waterRequirementStatus = 'Satisfied by Rainfall';
    actionRecommendation = `No immediate irrigation required. Recent rainfall (${rainfall} mm) covers moisture demands. Ensure field drainage.`;
  } else if (rainfall >= 70) {
    adjustedIntervalDays += 2;
    waterRequirementStatus = 'Low (Rainfall Assisted)';
    actionRecommendation = `Apply light supplementary irrigation after ${adjustedIntervalDays} days if topsoil dries out.`;
  } else if (temp >= 30 && rainfall < 40) {
    waterRequirementStatus = 'High (Evapotranspiration Peak)';
    actionRecommendation = `Irrigate every ${adjustedIntervalDays} days (${estimatedLitersPerHectareDay.toLocaleString()} L/ha) due to high temperatures (${temp}°C).`;
  } else {
    actionRecommendation = `Standard irrigation schedule: Irrigate every ${adjustedIntervalDays} days via drip or furrow system.`;
  }

  const reasoning = `For ${normCrop.charAt(0).toUpperCase() + normCrop.slice(1)} in ${district}, ambient temperature of ${temp}°C, humidity of ${humidity}%, and seasonal rainfall of ${rainfall}mm result in a calculated ET factor of ${profile.etFactor}.`;

  return {
    district,
    state,
    selectedCrop: normCrop,
    cropDisplayName: normCrop.charAt(0).toUpperCase() + normCrop.slice(1),
    regionalCrops,
    waterRequirement: waterRequirementStatus,
    recommendedIntervalDays: adjustedIntervalDays,
    estimatedLitersPerHectareDay,
    recommendation: actionRecommendation,
    reasoning,
    methodology: 'SOFTWARE-BASED ESTIMATION (No IoT Sensor Claimed)',
    dataSourceLabel: 'AgriSense Dynamic Crop Water Requirement Engine',
    weatherContext: {
      temperature: temp,
      humidity,
      rainfall
    },
    soilContext: {
      pH: soilData.ph || 6.5,
      N: soilData.N || 90
    }
  };
};
