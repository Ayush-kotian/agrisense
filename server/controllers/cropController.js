import { runTwoStageCropRecommendation } from '../services/cropCompatibilityEngine.js';
import { generateGeminiCropExplanation } from '../services/geminiExtractionService.js';
import { callMlXaiExplanation } from '../services/pythonMlClient.js';
import { fetchWeatherData, validateWeatherAgainstLiveApi } from '../services/weatherApiService.js';
import { normalizeLocation } from '../services/locationService.js';
import { getLocationSoilProfile, validateSoilValuesForRegion } from '../services/locationSoilService.js';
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
    if (!norm.success) {
      return res.status(400).json({ success: false, message: norm.error });
    }
    const locationSoil = getLocationSoilProfile(norm.district, norm.state);

    // Fetch live regional weather from Weather API
    const weatherRes = await fetchWeatherData(norm.district, norm.state);

    const isProvided = (v) => v !== undefined && v !== null && v !== '';

    // Compare any explicitly typed weather values against the region's live Weather API
    if (isProvided(temperature) || isProvided(humidity) || isProvided(rainfall)) {
      const weatherCheck = validateWeatherAgainstLiveApi(
        { temperature, humidity, rainfall },
        weatherRes,
        norm.district
      );
      if (!weatherCheck.isValid) {
        return res.status(400).json({
          success: false,
          message: weatherCheck.errors[0].message,
          fieldErrors: weatherCheck.errors,
          district: norm.district,
          liveWeather: weatherRes
        });
      }
    }

    const tempVal = isProvided(temperature) ? Number(temperature) : weatherRes.temperature;
    const humVal = isProvided(humidity) ? Number(humidity) : weatherRes.humidity;
    const rainVal = isProvided(rainfall) ? Number(rainfall) : weatherRes.rainfall;

    // Determine soil data source tag & fill any missing values from regional NBSS&LUP estimates
    let dataProvenance = soilSource || 'lab_report';
    const estimatedFields = [];

    const isMissingParam = (val) => val === undefined || val === null || val === '' || isNaN(Number(val));

    let nVal = N;
    let pVal = P;
    let kVal = K;
    let phVal = ph;

    if (isMissingParam(nVal)) {
      nVal = locationSoil.soilProfile.nitrogen.value;
      estimatedFields.push('nitrogen');
    }
    if (isMissingParam(pVal)) {
      pVal = locationSoil.soilProfile.phosphorus.value;
      estimatedFields.push('phosphorus');
    }
    if (isMissingParam(kVal)) {
      kVal = locationSoil.soilProfile.potassium.value;
      estimatedFields.push('potassium');
    }
    if (isMissingParam(phVal)) {
      phVal = locationSoil.soilProfile.ph.value;
      estimatedFields.push('ph');
    }

    if (estimatedFields.length === 4) {
      dataProvenance = 'location_estimated';
    } else if (estimatedFields.length > 0 && dataProvenance === 'lab_report') {
      dataProvenance = 'location_estimated';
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

    // Validate soil parameters against regional limits
    const regionalCheck = validateSoilValuesForRegion(
      { nitrogen: inputData.N, phosphorus: inputData.P, potassium: inputData.K, ph: inputData.ph },
      norm.district,
      norm.state
    );
    if (!regionalCheck.isValid) {
      return res.status(400).json({
        success: false,
        message: regionalCheck.errors[0].message,
        fieldErrors: regionalCheck.errors,
        district: norm.district,
        regionalRanges: locationSoil.soilProfile.ranges
      });
    }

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
      estimatedFields,
      regionalRanges: locationSoil.soilProfile.ranges,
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
