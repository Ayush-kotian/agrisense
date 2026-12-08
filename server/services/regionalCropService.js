/**
 * Regional Agricultural & Horticultural Knowledge Base Service
 * Strictly covers the 9 supported Karnataka districts, with Sugarcane added for Mandya.
 * Based on Government of Karnataka Department of Agriculture & Department of Horticulture Official Datasets.
 */

import { normalizeLocation } from './locationService.js';

export const DISTRICT_REGIONAL_AGRICULTURE = {
  'Chikkaballapura': {
    zone: 'Zone 5 - Eastern Dry Zone',
    soilGroup: 'Red Loamy & Sandy Clay Loam',
    avgAnnualRainfallMm: 740,
    irrigationType: 'Borewell & Rainfed',
    primaryCrops: [
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '32%', suitability: 'High', description: 'Primary staple dryland millet crop for Chikkaballapura red soils' },
      { crop: 'maize', category: 'Cereals', areaShare: '24%', suitability: 'High', description: 'Extensively cultivated cereal under rainfed and borewell irrigation' },
      { crop: 'mulberry', category: 'Sericulture / Plantation', areaShare: '13,358 Ha', suitability: 'High', description: 'Premier silk and mulberry sericulture hub of Karnataka (Sidlaghatta / Chikkaballapura)' },
      { crop: 'groundnut', category: 'Oilseeds', areaShare: '14%', suitability: 'High', description: 'Key dryland legume and oilseed crop suited to light red soils' },
      { crop: 'pigeonpeas', category: 'Pulses', areaShare: '10%', suitability: 'High', description: 'Red gram / Tur, intercropped with ragi or grown mono' },
      { crop: 'grapes', category: 'Horticulture (Fruits)', areaShare: '6%', suitability: 'High', description: 'Renowned commercial horticulture fruit crop of Chikkaballapura (Nandi Valley)' },
      { crop: 'tomato', category: 'Horticulture (Vegetables)', areaShare: '5%', suitability: 'High', description: 'Major commercial vegetable crop with extensive local mandi trade' },
      { crop: 'pomegranate', category: 'Horticulture (Fruits)', areaShare: '4%', suitability: 'High', description: 'High-value fruit crop grown in well-drained red soils' },
      { crop: 'mango', category: 'Horticulture (Fruits)', areaShare: '4%', suitability: 'High', description: 'Major plantation fruit crop across Sidlaghatta and Chikkaballapura' },
      { crop: 'watermelon', category: 'Horticulture (Fruits)', areaShare: '3%', suitability: 'Medium', description: 'Short duration commercial fruit crop in summer' },
      { crop: 'chickpea', category: 'Pulses', areaShare: '2%', suitability: 'Medium', description: 'Rabi pulse crop in dryland fields' }
    ]
  },
  'Udupi': {
    zone: 'Zone 10 - Coastal Zone',
    soilGroup: 'Coastal Alluvial & Laterite Soils',
    avgAnnualRainfallMm: 3850,
    irrigationType: 'High Rainfall & Canal / Riverine',
    primaryCrops: [
      { crop: 'rice', category: 'Cereals', areaShare: '48%', suitability: 'High', description: 'Dominant staple cereal crop in coastal high-rainfall alluvial plains' },
      { crop: 'coconut', category: 'Plantation Crops', areaShare: '28%', suitability: 'High', description: 'Major coastal perennial plantation crop with high economic return' },
      { crop: 'arecanut', category: 'Plantation Crops', areaShare: '12%', suitability: 'High', description: 'Key cash plantation crop grown along valleys and coastal belts' },
      { crop: 'cashew', category: 'Plantation Crops', areaShare: '6%', suitability: 'High', description: 'Drought-tolerant hill slope plantation crop' },
      { crop: 'banana', category: 'Horticulture (Fruits)', areaShare: '3%', suitability: 'High', description: 'Moisture-loving fruit crop suited to tropical coastal climate' },
      { crop: 'blackgram', category: 'Pulses', areaShare: '2%', suitability: 'Medium', description: 'Residual moisture pulse grown post paddy harvest' },
      { crop: 'watermelon', category: 'Horticulture (Fruits)', areaShare: '1%', suitability: 'Medium', description: 'Grown on riverbanks and coastal sand beds in dry season' }
    ]
  },
  'Dakshina Kannada': {
    zone: 'Zone 10 - Coastal Zone',
    soilGroup: 'Laterite & Coastal Alluvial',
    avgAnnualRainfallMm: 3900,
    irrigationType: 'High Rainfall & River Basins',
    primaryCrops: [
      { crop: 'arecanut', category: 'Plantation Crops', areaShare: '36%', suitability: 'High', description: 'Dominant commercial cash plantation crop across Mangaluru and Puttur' },
      { crop: 'coconut', category: 'Plantation Crops', areaShare: '32%', suitability: 'High', description: 'Coastal perennial plantation crop' },
      { crop: 'rice', category: 'Cereals', areaShare: '18%', suitability: 'High', description: 'Paddy in coastal flood plains' },
      { crop: 'cashew', category: 'Plantation Crops', areaShare: '8%', suitability: 'High', description: 'Hill slope cashew plantation' },
      { crop: 'banana', category: 'Horticulture (Fruits)', areaShare: '4%', suitability: 'High', description: 'Tropical coastal fruit' }
    ]
  },
  'Kodagu': {
    zone: 'Zone 9 - Hill Zone (Malnad)',
    soilGroup: 'Deep Forest Loamy Soil',
    avgAnnualRainfallMm: 2700,
    irrigationType: 'High Rainfall & Hill Springs',
    primaryCrops: [
      { crop: 'coffee', category: 'Plantation Crops', areaShare: '65%', suitability: 'High', description: 'India’s coffee capital (Arabica & Robusta)' },
      { crop: 'rice', category: 'Cereals', areaShare: '18%', suitability: 'High', description: 'Valley floor paddy cultivation' },
      { crop: 'orange', category: 'Horticulture (Fruits)', areaShare: '10%', suitability: 'High', description: 'Famous Coorg Mandarin orange' },
      { crop: 'banana', category: 'Horticulture (Fruits)', areaShare: '4%', suitability: 'High', description: 'Intercropped in coffee estates' }
    ]
  },
  'Bengaluru Rural': {
    zone: 'Zone 5 - Eastern Dry Zone',
    soilGroup: 'Red Sandy Loam',
    avgAnnualRainfallMm: 810,
    irrigationType: 'Borewell & Drip Irrigation',
    primaryCrops: [
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '34%', suitability: 'High', description: 'Staple millet cereal' },
      { crop: 'grapes', category: 'Horticulture (Fruits)', areaShare: '16%', suitability: 'High', description: 'Bangalore Blue & Thompson Seedless grapes' },
      { crop: 'maize', category: 'Cereals', areaShare: '15%', suitability: 'High', description: 'Commercial grain crop' },
      { crop: 'mango', category: 'Horticulture (Fruits)', areaShare: '12%', suitability: 'High', description: 'Fruit orchards in Devanahalli and Hoskote' },
      { crop: 'tomato', category: 'Horticulture (Vegetables)', areaShare: '10%', suitability: 'High', description: 'Commercial peri-urban vegetable' },
      { crop: 'papaya', category: 'Horticulture (Fruits)', areaShare: '8%', suitability: 'High', description: 'High value fruit crop' }
    ]
  },
  'Bengaluru Urban': {
    zone: 'Zone 5 - Eastern Dry Zone',
    soilGroup: 'Red Loamy & Clayey Soil',
    avgAnnualRainfallMm: 860,
    irrigationType: 'Drip & Peri-Urban Borewell',
    primaryCrops: [
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '32%', suitability: 'High', description: 'Staple millet across Anekal and Yelahanka belts' },
      { crop: 'tomato', category: 'Horticulture (Vegetables)', areaShare: '22%', suitability: 'High', description: 'High-demand peri-urban vegetable crop' },
      { crop: 'grapes', category: 'Horticulture (Fruits)', areaShare: '14%', suitability: 'High', description: 'Bangalore Blue commercial viticulture' },
      { crop: 'maize', category: 'Cereals', areaShare: '12%', suitability: 'High', description: 'Commercial cereal & fodder crop' },
      { crop: 'banana', category: 'Horticulture (Fruits)', areaShare: '10%', suitability: 'High', description: 'Irrigated horticultural fruit crop' },
      { crop: 'papaya', category: 'Horticulture (Fruits)', areaShare: '10%', suitability: 'High', description: 'Fresh market horticultural fruit' }
    ]
  },
  'Shivamogga': {
    zone: 'Zone 8 - Southern Transition Zone / Malnad',
    soilGroup: 'Red Clay Loam & Laterite',
    avgAnnualRainfallMm: 1850,
    irrigationType: 'Bhadra Canal & High Rainfall',
    primaryCrops: [
      { crop: 'rice', category: 'Cereals', areaShare: '52%', suitability: 'High', description: 'Major rice bowl of Malnad region' },
      { crop: 'arecanut', category: 'Plantation Crops', areaShare: '25%', suitability: 'High', description: 'Commercial arecanut garden belt' },
      { crop: 'maize', category: 'Cereals', areaShare: '12%', suitability: 'High', description: 'Highland cereal crop' },
      { crop: 'banana', category: 'Horticulture', areaShare: '6%', suitability: 'High', description: 'Intercropped in garden lands' }
    ]
  },
  'Mysuru': {
    zone: 'Zone 6 - Southern Dry Zone',
    soilGroup: 'Red Sandy & Red Loamy Soil',
    avgAnnualRainfallMm: 780,
    irrigationType: 'Kabini & KRS Canal Irrigated',
    primaryCrops: [
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '30%', suitability: 'High', description: 'Dominant staple cereal of Mysuru region' },
      { crop: 'rice', category: 'Cereals', areaShare: '26%', suitability: 'High', description: 'Canal irrigated paddy in HD Kote and T Narsipura' },
      { crop: 'cotton', category: 'Fiber Crops', areaShare: '16%', suitability: 'High', description: 'Major cash crop in rainfed tracts' },
      { crop: 'maize', category: 'Cereals', areaShare: '14%', suitability: 'High', description: 'High commercial demand grain' },
      { crop: 'tobacco', category: 'Cash Crops', areaShare: '8%', suitability: 'High', description: 'Commercial flue-cured Virginia tobacco belt' },
      { crop: 'banana', category: 'Horticulture (Fruits)', areaShare: '6%', suitability: 'High', description: 'Nanjangud banana and plantain varieties' }
    ]
  },
  'Mandya': {
    zone: 'Zone 6 - Southern Dry Zone',
    soilGroup: 'Red Sandy Loam & Alluvial',
    avgAnnualRainfallMm: 700,
    irrigationType: 'KRS Canal Irrigated & Borewell',
    primaryCrops: [
      { crop: 'sugarcane', category: 'Cash Crops / Sugar', areaShare: '34%', suitability: 'High', description: 'Flagship KRS canal-irrigated commercial sugarcane belt ("Sugar Bowl of Karnataka")' },
      { crop: 'rice', category: 'Cereals', areaShare: '28%', suitability: 'High', description: 'Canal irrigated paddy belt of Visvesvaraya Canal' },
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '18%', suitability: 'High', description: 'Primary staple millet crop' },
      { crop: 'maize', category: 'Cereals', areaShare: '10%', suitability: 'High', description: 'Important commercial grain crop' },
      { crop: 'coconut', category: 'Plantation', areaShare: '6%', suitability: 'High', description: 'Plentiful along canal systems' },
      { crop: 'pigeonpeas', category: 'Pulses', areaShare: '4%', suitability: 'Medium', description: 'Pulse crop' }
    ]
  }
};

/**
 * Stage 1: Get regional crop candidates for a given supported district.
 */
export const getRegionalCropCandidates = (district, state = 'Karnataka') => {
  const normLoc = normalizeLocation(district || 'Chikkaballapura', state);
  const canonicalName = normLoc?.success ? normLoc.district : 'Chikkaballapura';
  const data = DISTRICT_REGIONAL_AGRICULTURE[canonicalName] || DISTRICT_REGIONAL_AGRICULTURE['Chikkaballapura'];

  return {
    district: canonicalName,
    state: 'Karnataka',
    zone: data.zone,
    soilGroup: data.soilGroup,
    avgAnnualRainfallMm: data.avgAnnualRainfallMm,
    irrigationType: data.irrigationType,
    dataSourceLabel: 'Govt of Karnataka Department of Agriculture & Department of Horticulture (Official District Ag Data)',
    primaryRegionalCrops: data.primaryCrops
  };
};
