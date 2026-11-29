import { calculateIrrigationRecommendation } from '../services/irrigationRecommendationService.js';
import { fetchWeatherData } from '../services/weatherApiService.js';
import { normalizeLocation } from '../services/locationService.js';
import FarmerProfile from '../models/FarmerProfile.js';

export const getIrrigationAdvice = async (req, res) => {
  try {
    let { crop, soilData, district, state } = req.body;

    // Get user profile if location is missing
    if (!district || !state) {
      const profile = await FarmerProfile.findOne({ userId: req.user._id });
      if (profile) {
        district = district || profile.district;
        state = state || profile.state;
      }
    }

    const norm = normalizeLocation(district || 'Chikkaballapura', state || 'Karnataka');
    const weatherData = await fetchWeatherData(norm.district, norm.state);

    const result = calculateIrrigationRecommendation(
      crop || 'ragi',
      soilData || { ph: 6.5, N: 90 },
      weatherData,
      norm.district,
      norm.state
    );

    res.json({
      success: true,
      irrigation: result
    });
  } catch (error) {
    console.error('[Irrigation Controller Error]', error);
    res.status(500).json({ message: error.message });
  }
};
