import { fetchWeatherData } from '../services/weatherApiService.js';
import FarmerProfile from '../models/FarmerProfile.js';

export const getWeather = async (req, res) => {
  try {
    let district = req.query.district;
    let state = req.query.state;

    if (!district || !state) {
      const profile = await FarmerProfile.findOne({ userId: req.user._id });
      if (profile) {
        district = district || profile.district;
        state = state || profile.state;
      }
    }

    const weatherData = await fetchWeatherData(district || 'Pune', state || 'Maharashtra');
    res.json(weatherData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
