import { runTwoStageCropRecommendation } from '../services/cropCompatibilityEngine.js';
import { generateGeminiCropExplanation } from '../services/geminiExtractionService.js';
import { callMlXaiExplanation } from '../services/pythonMlClient.js';
import { fetchWeatherData } from '../services/weatherApiService.js';
import { normalizeLocation } from '../services/locationService.js';
import { getLocationSoilProfile } from '../services/locationSoilService.js';
import FarmerProfile from '../models/FarmerProfile.js';

export const recommendCrops = async (req, res) => {
  try {
    let { N, P, K, ph, temperature, humidity, rainfall, district, state, soilSource, lang } = req.body;

    // Get user profile if location is not passed
    if (!district || !state) {
      const profile = await FarmerProfile.findOne({ userId: req.user._id });
      if (profile) {
        district = district || profile.district;
        state = state || profile.state;
      }
    }

    const norm = normalizeLocation(district || 'Chikkaballapura', state || 'Karnataka');
    const locationSoil = getLocationSoilProfile(norm.district, norm.state);

    // Fetch district-specific weather
    const weatherRes = await fetchWeatherData(norm.district, norm.state);
    const tempVal = Number(temperature || weatherRes.temperature || 25);
    const humVal = Number(humidity || weatherRes.humidity || 65);
    const rainVal = Number(rainfall || weatherRes.rainfall || 100);

    // Determine soil data source tag
    let dataProvenance = soilSource || 'lab_report';
    let nVal = N;
    let pVal = P;
    let kVal = K;
    let phVal = ph;

    if (nVal === undefined || nVal === null || nVal === '') {
      nVal = locationSoil.soilProfile.nitrogen.value;
      dataProvenance = 'location_estimated';
    }
    if (pVal === undefined || pVal === null || pVal === '') {
      pVal = locationSoil.soilProfile.phosphorus.value;
    }
    if (kVal === undefined || kVal === null || kVal === '') {
      kVal = locationSoil.soilProfile.potassium.value;
    }
    if (phVal === undefined || phVal === null || phVal === '') {
      phVal = locationSoil.soilProfile.ph.value;
    }

    const inputData = {
      N: Number(nVal),
      P: Number(pVal),
      K: Number(kVal),
      ph: Number(phVal),
      temperature: Number(tempVal),
      humidity: Number(humVal),
      rainfall: Number(rainVal),
      district: norm.district,
      state: norm.state
    };

    // Run Two-Stage Recommendation Engine (Stage 1 Regional Knowledge + Stage 2 Soil Compatibility)
    const pipelineResult = await runTwoStageCropRecommendation(inputData);

    // Generate Gemini Farmer-Friendly XAI Explanation
    const geminiExplanation = await generateGeminiCropExplanation({
      district: norm.district,
      state: norm.state,
      inputs: inputData,
      stage1RegionalCandidates: pipelineResult.stage1RegionalCandidates,
      topRecommendations: pipelineResult.stage2RecommendedCrops,
      lang: lang || 'en'
    });

    res.json({
      success: true,
      location: norm,
      dataProvenance,
      locationSoilProfile: locationSoil.soilProfile,
      inputs: inputData,
      weather: weatherRes,
      stage1RegionalCandidates: pipelineResult.stage1RegionalCandidates,
      stage2RecommendedCrops: pipelineResult.stage2RecommendedCrops,
      recommendations: pipelineResult.stage2RecommendedCrops.map(c => ({
        crop: c.crop,
        displayName: c.displayName,
        rank: c.rank,
        score: c.score,
        confidencePercent: c.confidencePercent,
        suitability: c.suitabilityTier,
        isRegional: c.isRegional,
        reasons: c.reasons,
        market: c.market
      })),
      xaiSummary: geminiExplanation,
      pipelineMeta: pipelineResult.pipelineMeta
    });
  } catch (error) {
    console.error('[Crop Controller Error]', error);
    res.status(500).json({ message: error.message });
  }
};

export const getXaiExplanation = async (req, res) => {
  try {
    const { N, P, K, ph, temperature, humidity, rainfall, crop, district, state } = req.body;

    const norm = normalizeLocation(district || 'Chikkaballapura', state || 'Karnataka');
    const weatherRes = await fetchWeatherData(norm.district, norm.state);

    const inputData = {
      N: Number(N ?? 210),
      P: Number(P ?? 32),
      K: Number(K ?? 240),
      ph: Number(ph ?? 6.5),
      temperature: Number(temperature || weatherRes.temperature || 25),
      humidity: Number(humidity || weatherRes.humidity || 65),
      rainfall: Number(rainfall || weatherRes.rainfall || 100)
    };

    const explanation = await callMlXaiExplanation(inputData, crop || 'maize');

    res.json({
      success: true,
      location: norm,
      xai: explanation
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
