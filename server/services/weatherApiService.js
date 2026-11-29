import axios from 'axios';
import { normalizeLocation } from './locationService.js';

/**
 * District Weather Metrics Database (Fallback for development/offline testing)
 * Provides climate metrics specific to each Karnataka district.
 */
const DISTRICT_CLIMATE_MOCK = {
  'Chikkaballapura': {
    temperature: 24.5,
    humidity: 62,
    rainfall: 82.0, // mm monthly average for Chikkaballapura
    windSpeed: 14.2,
    condition: 'Partly Cloudy',
    description: 'Dry semi-arid Maidan climate with mild breezes',
    forecast: [
      { day: 'Mon', tempMax: 26, tempMin: 18, condition: 'Partly Cloudy', rainfallProb: 15 },
      { day: 'Tue', tempMax: 25, tempMin: 18, condition: 'Sunny', rainfallProb: 10 },
      { day: 'Wed', tempMax: 24, tempMin: 17, condition: 'Light Rain', rainfallProb: 40 },
      { day: 'Thu', tempMax: 25, tempMin: 18, condition: 'Partly Cloudy', rainfallProb: 20 },
      { day: 'Fri', tempMax: 26, tempMin: 19, condition: 'Sunny', rainfallProb: 10 }
    ]
  },
  'Udupi': {
    temperature: 28.2,
    humidity: 84,
    rainfall: 260.0, // mm monthly average for coastal Udupi
    windSpeed: 18.5,
    condition: 'Tropical Humid / Light Rain',
    description: 'Heavy coastal humid weather with high evapotranspiration',
    forecast: [
      { day: 'Mon', tempMax: 29, tempMin: 23, condition: 'Heavy Rain', rainfallProb: 85 },
      { day: 'Tue', tempMax: 28, tempMin: 23, condition: 'Moderate Rain', rainfallProb: 75 },
      { day: 'Wed', tempMax: 28, tempMin: 22, condition: 'Light Rain', rainfallProb: 60 },
      { day: 'Thu', tempMax: 29, tempMin: 23, condition: 'Partly Cloudy', rainfallProb: 35 },
      { day: 'Fri', tempMax: 30, tempMin: 24, condition: 'Humid & Sunny', rainfallProb: 20 }
    ]
  },
  'Bengaluru Urban': {
    temperature: 25.0,
    humidity: 65,
    rainfall: 110.0,
    windSpeed: 13.0,
    condition: 'Pleasant & Clouded',
    description: 'Moderate high-altitude plateau climate'
  },
  'Kolar': {
    temperature: 25.5,
    humidity: 60,
    rainfall: 78.0,
    windSpeed: 15.0,
    condition: 'Clear Sky / Dry',
    description: 'Dry Eastern Maidan climate'
  },
  'Mandya': {
    temperature: 26.8,
    humidity: 70,
    rainfall: 130.0,
    windSpeed: 11.5,
    condition: 'Humid & Warm',
    description: 'Canal-irrigated valley agricultural climate'
  },
  'Belagavi': {
    temperature: 23.8,
    humidity: 75,
    rainfall: 160.0,
    windSpeed: 16.0,
    condition: 'Cool & Breeze',
    description: 'Northern transition belt climate'
  },
  'Kalaburagi': {
    temperature: 31.5,
    humidity: 45,
    rainfall: 65.0,
    windSpeed: 12.0,
    condition: 'Warm & Dry',
    description: 'Hot semi-arid Northern Maidan climate'
  },
  'Dakshina Kannada': {
    temperature: 28.5,
    humidity: 86,
    rainfall: 275.0,
    windSpeed: 19.0,
    condition: 'Coastal Humid & Rain',
    description: 'Tropical coastal monsoonal climate'
  }
};

export const fetchWeatherData = async (districtInput, stateInput = 'Karnataka') => {
  const norm = normalizeLocation(districtInput, stateInput);
  if (!norm.success) {
    throw new Error('Invalid district specified');
  }

  const district = norm.district;
  const state = norm.state;
  const lat = norm.latitude;
  const lon = norm.longitude;

  const apiKey = process.env.WEATHER_API_KEY;
  const baseUrl = process.env.WEATHER_API_BASE_URL || 'https://api.openweathermap.org/data/2.5';

  if (apiKey && apiKey !== 'your_openweather_api_key_here') {
    try {
      const response = await axios.get(`${baseUrl}/weather`, {
        params: { lat, lon, units: 'metric', appid: apiKey }
      });
      if (response.data) {
        return {
          isMock: false,
          source: `Live OpenWeatherMap API (${district}, ${state})`,
          district,
          state,
          latitude: lat,
          longitude: lon,
          temperature: response.data.main.temp,
          humidity: response.data.main.humidity,
          rainfall: response.data.rain ? (response.data.rain['1h'] || response.data.rain['3h'] || 100) : 95,
          windSpeed: response.data.wind.speed,
          condition: response.data.weather[0].main,
          description: response.data.weather[0].description,
          icon: response.data.weather[0].icon
        };
      }
    } catch (err) {
      console.warn(`[Weather API Warning] ${err.message}. Using district-specific climate dataset for ${district}.`);
    }
  }

  // District-specific Climate Fallback (Tagged clearly per PRD)
  const mock = DISTRICT_CLIMATE_MOCK[district] || {
    temperature: 26.0,
    humidity: 68,
    rainfall: 105.0,
    windSpeed: 13.0,
    condition: 'Partly Cloudy',
    description: `Agricultural climate for ${district}, ${state}`
  };

  return {
    isMock: true,
    dataSourceLabel: `DEVELOPMENT / MOCK WEATHER DATA (${district}, ${state})`,
    district,
    state,
    latitude: lat,
    longitude: lon,
    temperature: mock.temperature,
    humidity: mock.humidity,
    rainfall: mock.rainfall,
    windSpeed: mock.windSpeed,
    condition: mock.condition,
    description: mock.description,
    forecast: mock.forecast || [
      { day: 'Mon', tempMax: mock.temperature + 2, tempMin: mock.temperature - 5, condition: mock.condition, rainfallProb: 20 },
      { day: 'Tue', tempMax: mock.temperature + 1, tempMin: mock.temperature - 6, condition: 'Partly Cloudy', rainfallProb: 15 },
      { day: 'Wed', tempMax: mock.temperature, tempMin: mock.temperature - 5, condition: 'Sunny', rainfallProb: 10 },
      { day: 'Thu', tempMax: mock.temperature + 2, tempMin: mock.temperature - 4, condition: 'Clear Sky', rainfallProb: 10 },
      { day: 'Fri', tempMax: mock.temperature + 3, tempMin: mock.temperature - 4, condition: 'Partly Cloudy', rainfallProb: 25 }
    ]
  };
};
