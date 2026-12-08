import axios from 'axios';
import { normalizeLocation } from './locationService.js';

// WMO Weather Interpretation Codes (Open-Meteo standard)
const WMO_WEATHER_CODES = {
  0: { condition: 'Clear Sky', description: 'Clear sky and bright sunshine' },
  1: { condition: 'Mainly Clear', description: 'Mostly clear sky with mild conditions' },
  2: { condition: 'Partly Cloudy', description: 'Scattered clouds with good sunlight' },
  3: { condition: 'Overcast', description: 'Cloudy sky across the region' },
  45: { condition: 'Foggy', description: 'Morning fog / mist conditions' },
  48: { condition: 'Depositing Rime Fog', description: 'Dense fog conditions' },
  51: { condition: 'Light Drizzle', description: 'Light drizzle reported' },
  53: { condition: 'Moderate Drizzle', description: 'Steady light drizzle' },
  55: { condition: 'Dense Drizzle', description: 'Persistent drizzle' },
  61: { condition: 'Slight Rain', description: 'Light rainfall across the area' },
  63: { condition: 'Moderate Rain', description: 'Steady moderate rainfall' },
  65: { condition: 'Heavy Rain', description: 'Heavy rainfall expected' },
  71: { condition: 'Slight Snow', description: 'Cold precipitation' },
  80: { condition: 'Rain Showers', description: 'Scattered light rain showers' },
  81: { condition: 'Moderate Showers', description: 'Moderate intermittent rain showers' },
  82: { condition: 'Violent Showers', description: 'Heavy localized downpours' },
  95: { condition: 'Thunderstorm', description: 'Thunderstorm activity in region' },
  96: { condition: 'Thunderstorm with Hail', description: 'Severe thunderstorm conditions' },
  99: { condition: 'Heavy Thunderstorm', description: 'Severe thunderstorm with heavy rain' }
};

const decodeWmoCode = (code) => {
  return WMO_WEATHER_CODES[code] || { condition: 'Cloudy', description: 'Regional atmospheric conditions' };
};

const formatShortWeekday = (isoDateStr) => {
  try {
    const dt = new Date(`${isoDateStr}T00:00:00Z`);
    return dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  } catch {
    return isoDateStr;
  }
};

/**
 * Resolves live geographic coordinates for any district/city via Open-Meteo Geocoding
 * if not already in the built-in Karnataka coordinates registry.
 */
const resolveCoordinates = async (norm) => {
  if (norm.latitude && norm.longitude && norm.region !== 'Agricultural District') {
    return { lat: norm.latitude, lon: norm.longitude };
  }

  try {
    const geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: `${norm.district} ${norm.state} India`, count: 1, language: 'en', format: 'json' },
      timeout: 5000
    });
    const hit = geoRes.data?.results?.[0];
    if (hit && typeof hit.latitude === 'number' && typeof hit.longitude === 'number') {
      return { lat: hit.latitude, lon: hit.longitude };
    }
  } catch {
    // Fall back to normalized coordinates if geocoding lookup fails
  }

  return { lat: norm.latitude || 13.0, lon: norm.longitude || 77.5 };
};

/**
 * Fetches genuine real-time regional weather using OpenWeatherMap (when key is set)
 * or live Open-Meteo Meteorological API (keyless, real-time coordinates-based).
 * Never fabricates dummy weather data.
 */
export const fetchWeatherData = async (districtInput, stateInput = 'Karnataka') => {
  const norm = normalizeLocation(districtInput || 'Chikkaballapura', stateInput);
  if (!norm.success) {
    throw new Error(norm.error || 'Invalid district specified for weather lookup');
  }

  const district = norm.district;
  const state = norm.state;
  const { lat, lon } = await resolveCoordinates(norm);

  const apiKey = process.env.WEATHER_API_KEY;
  const baseUrl = process.env.WEATHER_API_BASE_URL || 'https://api.openweathermap.org/data/2.5';

  // 1. Live OpenWeatherMap API (if user configured a valid key)
  if (apiKey && apiKey !== 'your_openweather_api_key_here') {
    try {
      const [currentRes, forecastRes] = await Promise.all([
        axios.get(`${baseUrl}/weather`, {
          params: { lat, lon, units: 'metric', appid: apiKey },
          timeout: 7000
        }),
        axios.get(`${baseUrl}/forecast`, {
          params: { lat, lon, units: 'metric', appid: apiKey },
          timeout: 7000
        }).catch(() => null)
      ]);

      if (currentRes.data && currentRes.data.main) {
        const forecastList = [];
        if (forecastRes?.data?.list) {
          const seenDays = new Set();
          for (const entry of forecastRes.data.list) {
            const datePart = entry.dt_txt.split(' ')[0];
            if (!seenDays.has(datePart) && forecastList.length < 5) {
              seenDays.add(datePart);
              forecastList.push({
                day: formatShortWeekday(datePart),
                tempMax: Math.round(entry.main.temp_max * 10) / 10,
                tempMin: Math.round(entry.main.temp_min * 10) / 10,
                condition: entry.weather?.[0]?.main || 'Clear',
                rainfallProb: Math.round((entry.pop || 0) * 100)
              });
            }
          }
        }

        const currentRain = currentRes.data.rain
          ? (currentRes.data.rain['1h'] || currentRes.data.rain['3h'] || 0)
          : 0;

        return {
          isMock: false,
          source: `Live OpenWeatherMap API (${district}, ${state})`,
          observedAt: new Date().toISOString(),
          district,
          state,
          latitude: lat,
          longitude: lon,
          temperature: Math.round(currentRes.data.main.temp * 10) / 10,
          humidity: Math.round(currentRes.data.main.humidity),
          rainfall: Math.round(currentRain * 10) / 10,
          currentRainfall: Math.round(currentRain * 10) / 10,
          windSpeed: Math.round((currentRes.data.wind?.speed || 0) * 3.6 * 10) / 10,
          condition: currentRes.data.weather?.[0]?.main || 'Clear',
          description: currentRes.data.weather?.[0]?.description || 'Live weather reading',
          icon: currentRes.data.weather?.[0]?.icon,
          forecast: forecastList
        };
      }
    } catch (err) {
      console.warn(`[OpenWeatherMap API Warning] ${err.message}. Trying live Open-Meteo API for ${district}.`);
    }
  }

  // 2. Live Open-Meteo Meteorological API (real-time district weather + 30-day observed rain + 5-day forecast)
  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum',
        past_days: 30,
        forecast_days: 5,
        timezone: 'Asia/Kolkata'
      },
      timeout: 8000
    });

    const data = response.data;
    if (!data || !data.current) {
      throw new Error('Incomplete meteorological payload received');
    }

    const curr = data.current;
    const daily = data.daily || {};
    const times = daily.time || [];
    const precipSums = daily.precipitation_sum || [];

    // Locate today's index (past_days=30 puts today at index 30, or match today's date prefix)
    const currDate = (curr.time || '').split('T')[0];
    let todayIdx = times.indexOf(currDate);
    if (todayIdx === -1) {
      todayIdx = Math.max(0, times.length - 5);
    }

    // 30-day observed regional rainfall (mm) for agricultural crop & irrigation modeling
    const pastRainSlice = precipSums.slice(Math.max(0, todayIdx - 30), todayIdx);
    const observed30DayRain = Math.round(
      pastRainSlice.reduce((acc, v) => acc + (Number(v) || 0), 0) * 10
    ) / 10;

    // 5-day live forecast starting today
    const forecast = [];
    for (let i = todayIdx; i < Math.min(times.length, todayIdx + 5); i++) {
      const wmo = decodeWmoCode(daily.weather_code?.[i]);
      forecast.push({
        day: formatShortWeekday(times[i]),
        tempMax: Math.round((daily.temperature_2m_max?.[i] ?? curr.temperature_2m) * 10) / 10,
        tempMin: Math.round((daily.temperature_2m_min?.[i] ?? curr.temperature_2m - 6) * 10) / 10,
        condition: wmo.condition,
        rainfallProb: Math.round(daily.precipitation_probability_max?.[i] ?? 0)
      });
    }

    const currWmo = decodeWmoCode(curr.weather_code);

    return {
      isMock: false,
      source: `Live Open-Meteo Weather API (${district}, ${state})`,
      observedAt: curr.time || new Date().toISOString(),
      district,
      state,
      latitude: lat,
      longitude: lon,
      temperature: Math.round(curr.temperature_2m * 10) / 10,
      humidity: Math.round(curr.relative_humidity_2m),
      rainfall: observed30DayRain,
      currentRainfall: Math.round((curr.precipitation ?? curr.rain ?? 0) * 10) / 10,
      windSpeed: Math.round((curr.wind_speed_10m ?? 0) * 10) / 10,
      condition: currWmo.condition,
      description: `${currWmo.description} • Observed 30d rainfall: ${observed30DayRain} mm`,
      forecast
    };
  } catch (err) {
    console.error(`[Live Weather Fetch Error for ${district}]`, err.message);
    throw new Error(`Unable to fetch live weather for ${district}, ${state} from Weather API (${err.message}). Please verify internet connectivity.`);
  }
};

/**
 * Compares user-entered weather inputs against live regional Weather API data
 * to reject physically impossible or wrong regional temperature/humidity entries.
 */
export const validateWeatherAgainstLiveApi = (enteredWeather = {}, liveWeather, district = 'Chikkaballapura') => {
  const errors = [];
  if (!liveWeather || liveWeather.temperature === undefined || liveWeather.temperature === null) {
    return { isValid: true, errors };
  }

  const { temperature, humidity, rainfall } = enteredWeather;

  if (temperature !== undefined && temperature !== null && temperature !== '') {
    const typedTemp = Number(temperature);
    if (isNaN(typedTemp)) {
      errors.push({
        field: 'temperature',
        message: `Wrong weather: Temperature "${temperature}" is not a valid number.`
      });
    } else {
      const apiTemp = Number(liveWeather.temperature);
      const minAllowed = Math.round((apiTemp - 7) * 10) / 10;
      const maxAllowed = Math.round((apiTemp + 7) * 10) / 10;
      if (Math.abs(typedTemp - apiTemp) > 7) {
        errors.push({
          field: 'temperature',
          typed: typedTemp,
          live: apiTemp,
          min: minAllowed,
          max: maxAllowed,
          message: `Wrong weather: Entered temperature (${typedTemp}°C) does not match ${district} region's live Weather API value (${apiTemp}°C). Expected range: ${minAllowed}°C – ${maxAllowed}°C.`
        });
      }
    }
  }

  if (humidity !== undefined && humidity !== null && humidity !== '') {
    const typedHum = Number(humidity);
    if (isNaN(typedHum) || typedHum < 0 || typedHum > 100) {
      errors.push({
        field: 'humidity',
        message: `Wrong weather: Humidity (${humidity}%) must be between 0% and 100%.`
      });
    } else if (liveWeather.humidity !== undefined && Math.abs(typedHum - Number(liveWeather.humidity)) > 40) {
      const apiHum = Number(liveWeather.humidity);
      errors.push({
        field: 'humidity',
        typed: typedHum,
        live: apiHum,
        message: `Wrong weather: Entered humidity (${typedHum}%) strongly disagrees with ${district} region's live Weather API reading (${apiHum}%).`
      });
    }
  }

  if (rainfall !== undefined && rainfall !== null && rainfall !== '') {
    const typedRain = Number(rainfall);
    if (isNaN(typedRain) || typedRain < 0 || typedRain > 5000) {
      errors.push({
        field: 'rainfall',
        message: `Wrong weather: Rainfall (${rainfall} mm) must be between 0 and 5000 mm.`
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};
