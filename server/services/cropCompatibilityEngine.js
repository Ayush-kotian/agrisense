/**
 * Stage 2: Farm-Specific Soil & Agronomic Compatibility Engine
 * Evaluates Stage 1 regional candidate crops and ML predictions against farmer's 
 * actual soil test values (N, P, K, pH), weather (temp, humidity, rainfall), 
 * season, and irrigation status.
 */

import { getRegionalCropCandidates } from './regionalCropService.js';
import { callMlCropRecommendation } from './pythonMlClient.js';
import { fetchMarketPrices } from './marketApiService.js';

// Crop Agronomic Profile Ranges (Optimal N, P, K, pH, Temp, Humidity, Rainfall bounds)
const CROP_AGRONOMIC_PROFILES = {
  rice: {
    minN: 50, maxN: 120, optN: 80,
    minP: 30, maxP: 70, optP: 45,
    minK: 30, maxK: 60, optK: 40,
    minPh: 5.5, maxPh: 7.5, optPh: 6.5,
    minTemp: 20, maxTemp: 38, optTemp: 26,
    minHumidity: 60, maxHumidity: 95, optHumidity: 80,
    minRainfall: 150, maxRainfall: 350, optRainfall: 220,
    waterRequirement: 'High (Canal / Heavy Flooded Irrigation Required)'
  },
  ragi: {
    minN: 30, maxN: 90, optN: 60,
    minP: 20, maxP: 50, optP: 35,
    minK: 20, maxK: 60, optK: 35,
    minPh: 5.5, maxPh: 7.8, optPh: 6.5,
    minTemp: 18, maxTemp: 35, optTemp: 27,
    minHumidity: 40, maxHumidity: 85, optHumidity: 60,
    minRainfall: 50, maxRainfall: 140, optRainfall: 90,
    waterRequirement: 'Low to Moderate (Drought Tolerant / Rainfed)'
  },
  maize: {
    minN: 50, maxN: 110, optN: 80,
    minP: 30, maxP: 65, optP: 45,
    minK: 25, maxK: 55, optK: 40,
    minPh: 5.8, maxPh: 7.6, optPh: 6.5,
    minTemp: 18, maxTemp: 35, optTemp: 24,
    minHumidity: 45, maxHumidity: 85, optHumidity: 65,
    minRainfall: 60, maxRainfall: 160, optRainfall: 100,
    waterRequirement: 'Moderate (Rainfed / Light Borewell)'
  },
  groundnut: {
    minN: 15, maxN: 45, optN: 25,
    minP: 20, maxP: 50, optP: 35,
    minK: 30, maxK: 70, optK: 45,
    minPh: 6.0, maxPh: 7.5, optPh: 6.8,
    minTemp: 20, maxTemp: 34, optTemp: 28,
    minHumidity: 40, maxHumidity: 80, optHumidity: 60,
    minRainfall: 45, maxRainfall: 130, optRainfall: 85,
    waterRequirement: 'Low to Moderate (Light Soils / Rainfed)'
  },
  pigeonpeas: {
    minN: 15, maxN: 40, optN: 25,
    minP: 30, maxP: 70, optP: 50,
    minK: 15, maxK: 45, optK: 30,
    minPh: 6.0, maxPh: 7.8, optPh: 6.8,
    minTemp: 18, maxTemp: 36, optTemp: 28,
    minHumidity: 40, maxHumidity: 80, optHumidity: 60,
    minRainfall: 45, maxRainfall: 140, optRainfall: 90,
    waterRequirement: 'Low (Deep Rooted / Rainfed)'
  },
  chickpea: {
    minN: 15, maxN: 45, optN: 25,
    minP: 40, maxP: 80, optP: 60,
    minK: 65, maxK: 100, optK: 80,
    minPh: 6.0, maxPh: 8.0, optPh: 7.0,
    minTemp: 15, maxTemp: 28, optTemp: 20,
    minHumidity: 30, maxHumidity: 70, optHumidity: 50,
    minRainfall: 35, maxRainfall: 110, optRainfall: 70,
    waterRequirement: 'Low (Residual Soil Moisture / Light Irrigation)'
  },
  grapes: {
    minN: 60, maxN: 140, optN: 95,
    minP: 35, maxP: 75, optP: 55,
    minK: 120, maxK: 240, optK: 180,
    minPh: 6.0, maxPh: 7.8, optPh: 6.8,
    minTemp: 15, maxTemp: 36, optTemp: 25,
    minHumidity: 35, maxHumidity: 75, optHumidity: 55,
    minRainfall: 40, maxRainfall: 120, optRainfall: 70,
    waterRequirement: 'Controlled Drip Irrigation (High-Value Horticulture)'
  },
  pomegranate: {
    minN: 40, maxN: 100, optN: 70,
    minP: 25, maxP: 60, optP: 40,
    minK: 80, maxK: 160, optK: 120,
    minPh: 6.5, maxPh: 8.2, optPh: 7.2,
    minTemp: 18, maxTemp: 38, optTemp: 28,
    minHumidity: 30, maxHumidity: 70, optHumidity: 50,
    minRainfall: 30, maxRainfall: 100, optRainfall: 60,
    waterRequirement: 'Drip Irrigation (Semiarid Horticulture)'
  },
  coconut: {
    minN: 30, maxN: 80, optN: 50,
    minP: 15, maxP: 45, optP: 30,
    minK: 40, maxK: 90, optK: 60,
    minPh: 5.2, maxPh: 7.8, optPh: 6.5,
    minTemp: 22, maxTemp: 36, optTemp: 27,
    minHumidity: 65, maxHumidity: 95, optHumidity: 80,
    minRainfall: 140, maxRainfall: 300, optRainfall: 220,
    waterRequirement: 'High (Coastal / Basin Irrigation)'
  },
  arecanut: {
    minN: 40, maxN: 90, optN: 60,
    minP: 20, maxP: 50, optP: 35,
    minK: 50, maxK: 110, optK: 80,
    minPh: 5.5, maxPh: 7.2, optPh: 6.2,
    minTemp: 20, maxTemp: 35, optTemp: 26,
    minHumidity: 60, maxHumidity: 95, optHumidity: 80,
    minRainfall: 150, maxRainfall: 320, optRainfall: 230,
    waterRequirement: 'High (Perennial Valley Irrigation)'
  },
  banana: {
    minN: 80, maxN: 140, optN: 100,
    minP: 60, maxP: 110, optP: 80,
    minK: 40, maxK: 90, optK: 60,
    minPh: 5.5, maxPh: 7.5, optPh: 6.5,
    minTemp: 20, maxTemp: 36, optTemp: 27,
    minHumidity: 60, maxHumidity: 95, optHumidity: 80,
    minRainfall: 90, maxRainfall: 220, optRainfall: 140,
    waterRequirement: 'High (Regular Irrigation / Moisture Loving)'
  },
  cotton: {
    minN: 90, maxN: 140, optN: 115,
    minP: 35, maxP: 60, optP: 45,
    minK: 15, maxK: 45, optK: 25,
    minPh: 5.8, maxPh: 8.0, optPh: 6.9,
    minTemp: 22, maxTemp: 38, optTemp: 26,
    minHumidity: 40, maxHumidity: 85, optHumidity: 60,
    minRainfall: 60, maxRainfall: 140, optRainfall: 80,
    waterRequirement: 'Moderate (Deep Black Soil Cotton)'
  },
  sugarcane: {
    minN: 80, maxN: 260, optN: 150,
    minP: 30, maxP: 80, optP: 50,
    minK: 40, maxK: 140, optK: 80,
    minPh: 6.0, maxPh: 8.2, optPh: 7.0,
    minTemp: 20, maxTemp: 38, optTemp: 27,
    minHumidity: 50, maxHumidity: 90, optHumidity: 72,
    minRainfall: 50, maxRainfall: 200, optRainfall: 110,
    waterRequirement: 'High (KRS Canal / Subsurface Drip Irrigation)'
  }
};

/**
 * Calculates parameter suitability score (0 to 1) based on bell curve distance from optimal value.
 */
function scoreParameter(val, min, max, opt) {
  if (val === undefined || val === null || isNaN(val)) return 0.7;
  if (val >= min && val <= max) {
    const spread = (max - min) / 2 || 1;
    const dist = Math.abs(val - opt);
    return Math.max(0.65, 1.0 - (dist / (spread * 2.5)));
  }
  // Penalize out-of-bounds values
  if (val < min) return Math.max(0.2, 1.0 - ((min - val) / min));
  return Math.max(0.2, 1.0 - ((val - max) / max));
}

/**
 * Main Stage 1 + Stage 2 Crop Recommendation Pipeline Engine
 */
export const runTwoStageCropRecommendation = async (inputs) => {
  const { N, P, K, ph, temperature, humidity, rainfall, district, state } = inputs;

  // Stage 1: Retrieve Regional Crop Candidates for District
  const regionalData = getRegionalCropCandidates(district, state);
  const regionalCropNames = regionalData.primaryRegionalCrops.map(c => c.crop.toLowerCase());

  // Stage 2A: Call Python ML Model for Agronomic Data-Driven Prediction
  let mlRecommendations = [];
  try {
    mlRecommendations = await callMlCropRecommendation({
      N, P, K, ph, temperature, humidity, rainfall
    });
  } catch (err) {
    console.warn('[Crop Engine Warning] Python ML client call failed, using agronomic matrix:', err.message);
  }

  // Combine unique crop set to evaluate (Stage 1 Regional + ML Top Candidates)
  const candidateSet = new Set();
  regionalCropNames.forEach(c => candidateSet.add(c));
  (mlRecommendations || []).forEach(r => candidateSet.add(r.crop.toLowerCase()));

  // Stage 2B: Farm-Specific Soil & Climate Compatibility Evaluation
  const evaluatedCrops = [];

  for (const cropName of candidateSet) {
    const profile = CROP_AGRONOMIC_PROFILES[cropName] || {
      minN: 30, maxN: 110, optN: 70,
      minP: 20, maxP: 70, optP: 40,
      minK: 20, maxK: 80, optK: 50,
      minPh: 5.5, maxPh: 7.8, optPh: 6.5,
      minTemp: 18, maxTemp: 36, optTemp: 26,
      minHumidity: 40, maxHumidity: 90, optHumidity: 65,
      minRainfall: 40, maxRainfall: 200, optRainfall: 100,
      waterRequirement: 'Moderate Irrigation'
    };

    // Calculate parameter sub-scores
    const nScore = scoreParameter(N, profile.minN, profile.maxN, profile.optN);
    const pScore = scoreParameter(P, profile.minP, profile.maxP, profile.optP);
    const kScore = scoreParameter(K, profile.minK, profile.maxK, profile.optK);
    const phScore = scoreParameter(ph, profile.minPh, profile.maxPh, profile.optPh);
    const tempScore = scoreParameter(temperature, profile.minTemp, profile.maxTemp, profile.optTemp);
    const humScore = scoreParameter(humidity, profile.minHumidity, profile.maxHumidity, profile.optHumidity);
    const rainScore = scoreParameter(rainfall, profile.minRainfall, profile.maxRainfall, profile.optRainfall);

    const soilFitScore = (nScore * 0.35) + (pScore * 0.25) + (kScore * 0.25) + (phScore * 0.15);
    const climateFitScore = (tempScore * 0.30) + (humScore * 0.25) + (rainScore * 0.45);

    // Is crop grown in this region historically? (Stage 1 Boost)
    const regionalObj = regionalData.primaryRegionalCrops.find(rc => rc.crop.toLowerCase() === cropName);
    const isRegional = Boolean(regionalObj);
    const regionalPrevalenceScore = isRegional ? (parseFloat(regionalObj.areaShare) / 40 || 0.85) : 0.40;

    // ML Score from Python model
    const mlMatch = (mlRecommendations || []).find(m => m.crop.toLowerCase() === cropName);
    const mlScore = mlMatch ? (mlMatch.score || mlMatch.confidencePercent / 100 || 0.8) : 0.45;

    // Heavy Penalty for high-water crops (like Paddy/Rice) in low-rainfall/dryland districts
    let penalizeFactor = 1.0;
    if (cropName === 'rice' && (district === 'Chikkaballapura' || district === 'Kolar') && rainfall < 160) {
      penalizeFactor = 0.35; // Rice is unsuitable in dryland Chikkaballapura unless massive canal water exists
    }

    // Weighted Final Suitability Score
    const finalScoreRaw = (
      (soilFitScore * 0.35) +
      (climateFitScore * 0.25) +
      (regionalPrevalenceScore * 0.25) +
      (mlScore * 0.15)
    ) * penalizeFactor;

    const finalConfidence = Math.min(98, Math.max(35, Math.round(finalScoreRaw * 100)));

    let suitabilityTier = 'Moderately Suitable';
    if (finalConfidence >= 82) suitabilityTier = 'Highly Recommended';
    else if (finalConfidence >= 70) suitabilityTier = 'Suitable';
    else if (finalConfidence < 50) suitabilityTier = 'Not Recommended (Resource Deficit)';

    // Formulate transparent agronomic reasons
    const reasons = [];
    if (isRegional) reasons.push(`Historically established crop in ${district} (${regionalObj.areaShare} regional area)`);
    if (soilFitScore > 0.80) reasons.push(`Soil N-P-K-pH match is excellent (${Math.round(soilFitScore * 100)}% fit)`);
    if (climateFitScore > 0.80) reasons.push(`Temperature and seasonal climate perfectly fit crop growth cycle`);
    if (cropName === 'rice' && penalizeFactor < 1.0) {
      reasons.push(`Water constraint: Paddy requires heavy flooding/canal irrigation (>150mm rain), which is limited in ${district}`);
    }

    evaluatedCrops.push({
      crop: cropName,
      displayName: cropName.charAt(0).toUpperCase() + cropName.slice(1),
      suitabilityTier,
      confidencePercent: finalConfidence,
      score: Number(finalScoreRaw.toFixed(3)),
      isRegional,
      regionalShare: isRegional ? regionalObj.areaShare : 'N/A',
      soilFitScore: Number(soilFitScore.toFixed(2)),
      climateFitScore: Number(climateFitScore.toFixed(2)),
      waterRequirement: profile.waterRequirement,
      reasons,
      agronomicBounds: profile
    });
  }

  // Sort evaluated crops by final score descending
  evaluatedCrops.sort((a, b) => b.score - a.score);

  // Add Market Prices to top recommendations
  const topCrops = evaluatedCrops.slice(0, 6);
  const cropNamesList = topCrops.map(c => c.crop);
  const marketData = await fetchMarketPrices(cropNamesList, district);

  const finalRecommendedCrops = topCrops.map((c, index) => {
    const marketObj = (marketData.prices || []).find(m => m.crop.toLowerCase() === c.crop.toLowerCase());
    return {
      rank: index + 1,
      ...c,
      market: marketObj || { currentPrice: 3500, unit: '₹/Quintal', trend: 'Stable' }
    };
  });

  return {
    location: {
      district: regionalData.district,
      state: regionalData.state,
      zone: regionalData.zone,
      soilGroup: regionalData.soilGroup
    },
    stage1RegionalCandidates: regionalData.primaryRegionalCrops.map(rc => ({
      crop: rc.crop,
      displayName: rc.crop.charAt(0).toUpperCase() + rc.crop.slice(1),
      category: rc.category,
      areaShare: rc.areaShare,
      description: rc.description,
      provenanceLabel: 'Govt of Karnataka Department of Agriculture'
    })),
    stage2RecommendedCrops: finalRecommendedCrops,
    agronomicInputs: inputs,
    pipelineMeta: {
      stage1Method: 'District Historical Agro-Climatic Dataset',
      stage2Method: 'Multi-Factor Agronomic Soil & Weather Compatibility + Python ML',
      dataSourceLabel: 'AgriSense Two-Stage Recommendation Engine'
    }
  };
};
