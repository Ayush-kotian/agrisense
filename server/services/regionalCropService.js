/**
 * Regional Agricultural & Horticultural Knowledge Base Service
 * Stage 1: District-Level Crop Candidate Generation
 * Based on Government of Karnataka Department of Agriculture & Department of Horticulture Official Datasets.
 */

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
  'Kolar': {
    zone: 'Zone 5 - Eastern Dry Zone',
    soilGroup: 'Red Loamy & Sandy Loam',
    avgAnnualRainfallMm: 730,
    irrigationType: 'Borewell & Tank Fed',
    primaryCrops: [
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '35%', suitability: 'High', description: 'Staple millet suited to dry red soils' },
      { crop: 'maize', category: 'Cereals', areaShare: '22%', suitability: 'High', description: 'High yield grain cereal' },
      { crop: 'groundnut', category: 'Oilseeds', areaShare: '15%', suitability: 'High', description: 'Dryland oilseed' },
      { crop: 'mango', category: 'Horticulture (Fruits)', areaShare: '10%', suitability: 'High', description: 'Kolar is famous for Srinivasapura mango belt' },
      { crop: 'tomato', category: 'Horticulture (Vegetables)', areaShare: '8%', suitability: 'High', description: 'Asia’s second largest tomato APMC market' },
      { crop: 'pigeonpeas', category: 'Pulses', areaShare: '6%', suitability: 'High', description: 'Essential pulse crop' },
      { crop: 'watermelon', category: 'Horticulture', areaShare: '4%', suitability: 'Medium', description: 'Commercial melon farming' }
    ]
  },
  'Mandya': {
    zone: 'Zone 6 - Southern Dry Zone',
    soilGroup: 'Red Sandy Loam & Alluvial',
    avgAnnualRainfallMm: 700,
    irrigationType: 'KRS Canal Irrigated & Borewell',
    primaryCrops: [
      { crop: 'rice', category: 'Cereals', areaShare: '38%', suitability: 'High', description: 'Canal irrigated paddy belt of Visvesvaraya Canal' },
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '28%', suitability: 'High', description: 'Primary staple millet crop' },
      { crop: 'maize', category: 'Cereals', areaShare: '15%', suitability: 'High', description: 'Important commercial grain crop' },
      { crop: 'coconut', category: 'Plantation', areaShare: '10%', suitability: 'High', description: 'Plentiful along canal systems' },
      { crop: 'pigeonpeas', category: 'Pulses', areaShare: '5%', suitability: 'Medium', description: 'Pulse crop' }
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
  'Hassan': {
    zone: 'Zone 7 - Southern Transition Zone / Malnad',
    soilGroup: 'Red Clay Loam & Lateritic Red Soil',
    avgAnnualRainfallMm: 1040,
    irrigationType: 'Hemavathi Canal & Rainfed',
    primaryCrops: [
      { crop: 'maize', category: 'Cereals', areaShare: '32%', suitability: 'High', description: 'Major commercial grain production' },
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '24%', suitability: 'High', description: 'Staple food crop in eastern talukas' },
      { crop: 'rice', category: 'Cereals', areaShare: '18%', suitability: 'High', description: 'Canal and river basin paddy' },
      { crop: 'potato', category: 'Horticulture (Vegetables)', areaShare: '12%', suitability: 'High', description: 'Hassan is famous for rainfed Kharif potato' },
      { crop: 'coconut', category: 'Plantation Crops', areaShare: '8%', suitability: 'High', description: 'Arasikere coconut belt' },
      { crop: 'coffee', category: 'Plantation Crops', areaShare: '6%', suitability: 'High', description: 'Sakleshpur highland coffee estates' }
    ]
  },
  'Tumakuru': {
    zone: 'Zone 4 - Central Dry Zone',
    soilGroup: 'Red Sandy & Shallow Black Soil',
    avgAnnualRainfallMm: 680,
    irrigationType: 'Borewell & Rainfed',
    primaryCrops: [
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '36%', suitability: 'High', description: 'Staple dryland cereal millet' },
      { crop: 'groundnut', category: 'Oilseeds', areaShare: '22%', suitability: 'High', description: 'Major dryland oilseed tract' },
      { crop: 'coconut', category: 'Plantation Crops', areaShare: '18%', suitability: 'High', description: 'Tiptur coconut hub of South India' },
      { crop: 'maize', category: 'Cereals', areaShare: '12%', suitability: 'High', description: 'Grain cereal under borewell' },
      { crop: 'pigeonpeas', category: 'Pulses', areaShare: '8%', suitability: 'High', description: 'Essential pulse crop' }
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
  'Belagavi': {
    zone: 'Zone 3 - Northern Transition Zone',
    soilGroup: 'Black Cotton (Vertisols) & Red Clay',
    avgAnnualRainfallMm: 820,
    irrigationType: 'Canal (Ghataprabha/Malaprabha) & Rainfed',
    primaryCrops: [
      { crop: 'maize', category: 'Cereals', areaShare: '28%', suitability: 'High', description: 'Major cereal grain crop' },
      { crop: 'cotton', category: 'Fiber Crops', areaShare: '18%', suitability: 'High', description: 'Commercial black soil fiber crop' },
      { crop: 'chickpea', category: 'Pulses', areaShare: '16%', suitability: 'High', description: 'Rabi Bengal gram in deep black soils' },
      { crop: 'groundnut', category: 'Oilseeds', areaShare: '12%', suitability: 'High', description: 'Kharif oilseed' },
      { crop: 'soybean', category: 'Legumes/Oilseeds', areaShare: '10%', suitability: 'High', description: 'Rich leguminous oilseed' },
      { crop: 'rice', category: 'Cereals', areaShare: '8%', suitability: 'Medium', description: 'Grown in high rainfall western talukas (Khanapur)' }
    ]
  },
  'Dharwad': {
    zone: 'Zone 3 - Northern Transition Zone',
    soilGroup: 'Medium to Deep Black Cotton Soil',
    avgAnnualRainfallMm: 770,
    irrigationType: 'Rainfed & Borewell',
    primaryCrops: [
      { crop: 'cotton', category: 'Fiber Crops', areaShare: '26%', suitability: 'High', description: 'Famous black soil cotton tract' },
      { crop: 'chickpea', category: 'Pulses', areaShare: '22%', suitability: 'High', description: 'Primary Rabi pulse crop' },
      { crop: 'maize', category: 'Cereals', areaShare: '20%', suitability: 'High', description: 'Dominant Kharif cereal' },
      { crop: 'groundnut', category: 'Oilseeds', areaShare: '14%', suitability: 'High', description: 'Kharif oilseed' },
      { crop: 'mungbean', category: 'Pulses', areaShare: '8%', suitability: 'Medium', description: 'Short duration Kharif pulse' }
    ]
  },
  'Kalaburagi': {
    zone: 'Zone 2 - North Eastern Dry Zone',
    soilGroup: 'Deep Black Cotton Soils (Vertisols)',
    avgAnnualRainfallMm: 750,
    irrigationType: 'Rainfed Dryland Agriculture',
    primaryCrops: [
      { crop: 'pigeonpeas', category: 'Pulses', areaShare: '42%', suitability: 'High', description: 'Pulse bowl of Karnataka (Red Gram / Tur)' },
      { crop: 'chickpea', category: 'Pulses', areaShare: '24%', suitability: 'High', description: 'Major Rabi legume crop' },
      { crop: 'cotton', category: 'Fiber Crops', areaShare: '14%', suitability: 'High', description: 'Commercial cash crop in deep black soil' },
      { crop: 'mungbean', category: 'Pulses', areaShare: '8%', suitability: 'Medium', description: 'Early season Kharif pulse' }
    ]
  },
  'Dakshina Kannada': {
    zone: 'Zone 10 - Coastal Zone',
    soilGroup: 'Laterite & Coastal Alluvial',
    avgAnnualRainfallMm: 3900,
    irrigationType: 'High Rainfall & River Basins',
    primaryCrops: [
      { crop: 'arecanut', category: 'Plantation Crops', areaShare: '36%', suitability: 'High', description: 'Dominant commercial cash plantation crop' },
      { crop: 'coconut', category: 'Plantation Crops', areaShare: '32%', suitability: 'High', description: 'Coastal perennial oil palm/coconut' },
      { crop: 'rice', category: 'Cereals', areaShare: '18%', suitability: 'High', description: 'Paddy in coastal flood plains' },
      { crop: 'cashew', category: 'Plantation Crops', areaShare: '8%', suitability: 'High', description: 'Hill slope plantation' },
      { crop: 'banana', category: 'Horticulture (Fruits)', areaShare: '4%', suitability: 'High', description: 'Tropical coastal fruit' }
    ]
  },
  'Uttara Kannada': {
    zone: 'Zone 10 & Zone 9 - Coastal & Malnad Transition',
    soilGroup: 'Laterite & Forest Soil',
    avgAnnualRainfallMm: 3200,
    irrigationType: 'High Rainfall & Springs',
    primaryCrops: [
      { crop: 'rice', category: 'Cereals', areaShare: '42%', suitability: 'High', description: 'Staple valley paddy' },
      { crop: 'arecanut', category: 'Plantation Crops', areaShare: '24%', suitability: 'High', description: 'Spice valley gardens (Sirsi / Siddapur)' },
      { crop: 'coconut', category: 'Plantation Crops', areaShare: '18%', suitability: 'High', description: 'Coastal coconut belt' },
      { crop: 'cashew', category: 'Plantation Crops', areaShare: '10%', suitability: 'High', description: 'Coastal processing cashew' }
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
  'Chitradurga': {
    zone: 'Zone 4 - Central Dry Zone',
    soilGroup: 'Medium Black & Red Sandy Soil',
    avgAnnualRainfallMm: 570,
    irrigationType: 'Borewell & Rainfed',
    primaryCrops: [
      { crop: 'groundnut', category: 'Oilseeds', areaShare: '30%', suitability: 'High', description: 'Major dryland oilseed production' },
      { crop: 'maize', category: 'Cereals', areaShare: '26%', suitability: 'High', description: 'Kharif commercial grain' },
      { crop: 'ragi', category: 'Cereals/Millets', areaShare: '18%', suitability: 'High', description: 'Dryland millet crop' },
      { crop: 'pomegranate', category: 'Horticulture (Fruits)', areaShare: '12%', suitability: 'High', description: 'Commercial arid horticulture fruit' },
      { crop: 'onion', category: 'Horticulture (Vegetables)', areaShare: '8%', suitability: 'High', description: 'Major commercial onion growing region' }
    ]
  }
};

const DEFAULT_KARNATAKA_AGRICULTURE = {
  zone: 'Karnataka Agro-Climatic Zone',
  soilGroup: 'Red Sandy Loam & Black Soil Mix',
  avgAnnualRainfallMm: 900,
  irrigationType: 'Borewell & Rainfed',
  primaryCrops: [
    { crop: 'maize', category: 'Cereals', areaShare: '25%', suitability: 'High', description: 'Widely cultivated versatile cereal across Karnataka' },
    { crop: 'ragi', category: 'Cereals/Millets', areaShare: '20%', suitability: 'High', description: 'Staple dryland cereal millet' },
    { crop: 'pigeonpeas', category: 'Pulses', areaShare: '12%', suitability: 'High', description: 'Key leguminous pulse crop' },
    { crop: 'groundnut', category: 'Oilseeds', areaShare: '10%', suitability: 'High', description: 'Oilseed suited to light soils' },
    { crop: 'chickpea', category: 'Pulses', areaShare: '8%', suitability: 'Medium', description: 'Rabi season pulse crop' }
  ]
};

import { normalizeLocation } from './locationService.js';

/**
 * Stage 1: Get regional crop candidates for a given district.
 */
export const getRegionalCropCandidates = (district, state = 'Karnataka') => {
  const normLoc = normalizeLocation(district, state);
  const canonicalName = normLoc?.district || normLoc?.canonicalName || (district ? district.trim() : 'Chikkaballapura');
  const data = DISTRICT_REGIONAL_AGRICULTURE[canonicalName] || DEFAULT_KARNATAKA_AGRICULTURE;

  return {
    district: canonicalName,
    state,
    zone: data.zone,
    soilGroup: data.soilGroup,
    avgAnnualRainfallMm: data.avgAnnualRainfallMm,
    irrigationType: data.irrigationType,
    dataSourceLabel: 'Govt of Karnataka Department of Agriculture & Department of Horticulture (Official District Ag Data)',
    primaryRegionalCrops: data.primaryCrops
  };
};
