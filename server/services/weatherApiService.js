import axios from 'axios';
import { normalizeLocation } from './locationService.js';

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes live weather cache
const STALE_MAX_MS = 6 * 60 * 60 * 1000; // 6 hours stale fallback if all external APIs rate-limit

const weatherCache = new Map();
const inFlightRequests = new Map();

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

const decodeWmoCode = (code) =>
  WMO_WEATHER_CODES[code] || { condition: 'Cloudy', description: 'Regional atmospheric conditions' };

const decodeMetSymbol = (symbol = '') => {
  const s = symbol.toLowerCase();
  if (s.includes('thunder')) return { condition: 'Thunderstorm', description: 'Thunderstorm activity in region' };
  if (s.includes('heavyrain')) return { condition: 'Heavy Rain', description: 'Heavy rainfall expected' };
  if (s.includes('rain') || s.includes('sleet')) return { condition: 'Moderate Rain', description: 'Rain showers reported' };
  if (s.includes('fog')) return { condition: 'Foggy', description: 'Morning fog / mist conditions' };
  if (s.includes('cloudy') && !s.includes('partly')) return { condition: 'Overcast', description: 'Cloudy sky across the region' };
  if (s.includes('partlycloudy')) return { condition: 'Partly Cloudy', description: 'Scattered clouds with good sunlight' };
  if (s.includes('fair')) return { condition: 'Mainly Clear', description: 'Mostly clear sky with mild conditions' };
  if (s.includes('clearsky')) return { condition: 'Clear Sky', description: 'Clear sky and bright sunshine' };
  return { condition: 'Partly Cloudy', description: 'Regional atmospheric conditions' };
};

const formatShortWeekday = (isoDateStr) => {
  try {
    const dt = new Date(`${isoDateStr}T00:00:00Z`);
    return dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  } catch {
    return isoDateStr;
  }
};

const toIstDateKey = (isoTimestamp) => {
  try {
    return new Date(isoTimestamp).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  } catch {
    return String(isoTimestamp).split('T')[0];
  }
};

const resolveCoordinates = async (norm) => {
  if (norm.latitude && norm.longitude) {
    return { lat: norm.latitude, lon: norm.longitude };
  }
  try {
    const geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: `${norm.district} ${norm.state} India`, count: 1, language: 'en', format: 'json' },
      timeout: 4000
    });
    const hit = geoRes.data?.results?.[0];
    if (hit && typeof hit.latitude === 'number' && typeof hit.longitude === 'number') {
      return { lat: hit.latitude, lon: hit.longitude };
    }
  } catch {
    // Fallback to Bengaluru region coordinates
  }
  return { lat: 13.0, lon: 77.5 };
};

/**
 * Provider 1: OpenWeatherMap (when WEATHER_API_KEY is configured)
 */
const fetchFromOpenWeatherMap = async (lat, lon, district, state) => {
  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey || apiKey === 'your_openweather_api_key_here') return null;

  const baseUrl = process.env.WEATHER_API_BASE_URL || 'https://api.openweathermap.org/data/2.5';
  const [currentRes, forecastRes] = await Promise.all([
    axios.get(`${baseUrl}/weather`, { params: { lat, lon, units: 'metric', appid: apiKey }, timeout: 5000 }),
    axios.get(`${baseUrl}/forecast`, { params: { lat, lon, units: 'metric', appid: apiKey }, timeout: 5000 }).catch(() => null)
  ]);

  if (!currentRes.data?.main) return null;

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

  const currentRain = currentRes.data.rain ? (currentRes.data.rain['1h'] || currentRes.data.rain['3h'] || 0) : 0;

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
    forecast: forecastList
  };
};

/**
 * Provider 2: MET Norway Weather API (keyless, fast, friendly to cloud hosting shared IPs)
 */
const fetchFromMetNorway = async (lat, lon, district, state) => {
  const response = await axios.get('https://api.met.no/weatherapi/locationforecast/2.0/compact', {
    params: { lat: Number(lat).toFixed(4), lon: Number(lon).toFixed(4) },
    headers: { 'User-Agent': 'AgriSense/2.0 https://github.com/Ayush-kotian/agrisense' },
    timeout: 5500
  });

  const series = response.data?.properties?.timeseries;
  if (!Array.isArray(series) || series.length === 0) {
    throw new Error('Empty timeseries from MET Norway');
  }

  const curr = series[0];
  const details = curr.data?.instant?.details || {};
  const next1h = curr.data?.next_1_hours || curr.data?.next_6_hours || {};
  const currRain = Number(next1h.details?.precipitation_amount ?? 0);
  const symbolInfo = decodeMetSymbol(next1h.summary?.symbol_code || curr.data?.next_12_hours?.summary?.symbol_code || '');

  // Group hourly readings by IST calendar date for 5-day forecast
  const dayBuckets = new Map();
  for (const entry of series) {
    const dateKey = toIstDateKey(entry.time);
    const temp = entry.data?.instant?.details?.air_temperature;
    if (temp === undefined) continue;
    if (!dayBuckets.has(dateKey)) {
      dayBuckets.set(dateKey, {
        temps: [],
        precips: [],
        symbols: []
      });
    }
    const bucket = dayBuckets.get(dateKey);
    bucket.temps.push(Number(temp));
    const pAmt = entry.data?.next_1_hours?.details?.precipitation_amount ?? entry.data?.next_6_hours?.details?.precipitation_amount ?? 0;
    bucket.precips.push(Number(pAmt));
    const sym = entry.data?.next_6_hours?.summary?.symbol_code || entry.data?.next_1_hours?.summary?.symbol_code;
    if (sym) bucket.symbols.push(sym);
  }

  const forecast = [];
  let total5DayRain = 0;
  for (const [dateKey, bucket] of dayBuckets.entries()) {
    if (forecast.length >= 5) break;
    const dayRain = bucket.precips.reduce((a, b) => a + b, 0);
    total5DayRain += dayRain;
    const midSym = bucket.symbols[Math.floor(bucket.symbols.length / 2)] || '';
    const rainEvents = bucket.precips.filter(p => p > 0.1).length;
    const rainProb = bucket.precips.length > 0 ? Math.min(95, Math.round((rainEvents / bucket.precips.length) * 100)) : 0;

    forecast.push({
      day: formatShortWeekday(dateKey),
      tempMax: Math.round(Math.max(...bucket.temps) * 10) / 10,
      tempMin: Math.round(Math.min(...bucket.temps) * 10) / 10,
      condition: decodeMetSymbol(midSym).condition,
      rainfallProb: rainProb
    });
  }

  return {
    isMock: false,
    source: `Live MET Norway Weather API (${district}, ${state})`,
    observedAt: curr.time || new Date().toISOString(),
    district,
    state,
    latitude: lat,
    longitude: lon,
    temperature: Math.round(Number(details.air_temperature) * 10) / 10,
    humidity: Math.round(Number(details.relative_humidity ?? 60)),
    rainfall: Math.round(total5DayRain * 10) / 10,
    currentRainfall: Math.round(currRain * 10) / 10,
    windSpeed: Math.round(Number(details.wind_speed ?? 0) * 3.6 * 10) / 10,
    condition: symbolInfo.condition,
    description: `${symbolInfo.description} • Humidity: ${Math.round(Number(details.relative_humidity ?? 60))}%`,
    forecast
  };
};

/**
 * Provider 3: Open-Meteo Meteorological API
 */
const fetchFromOpenMeteo = async (lat, lon, district, state) => {
  const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
    params: {
      latitude: lat,
      longitude: lon,
      current: 'temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum',
      past_days: 7,
      forecast_days: 5,
      timezone: 'Asia/Kolkata'
    },
    timeout: 5000
  });

  const data = response.data;
  if (!data || !data.current) {
    throw new Error('Incomplete meteorological payload received');
  }

  const curr = data.current;
  const daily = data.daily || {};
  const times = daily.time || [];
  const precipSums = daily.precipitation_sum || [];

  const currDate = (curr.time || '').split('T')[0];
  let todayIdx = times.indexOf(currDate);
  if (todayIdx === -1) todayIdx = Math.max(0, times.length - 5);

  const pastRainSlice = precipSums.slice(Math.max(0, todayIdx - 7), todayIdx);
  const observedRain = Math.round(pastRainSlice.reduce((acc, v) => acc + (Number(v) || 0), 0) * 10) / 10;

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
    rainfall: observedRain,
    currentRainfall: Math.round((curr.precipitation ?? curr.rain ?? 0) * 10) / 10,
    windSpeed: Math.round((curr.wind_speed_10m ?? 0) * 10) / 10,
    condition: currWmo.condition,
    description: `${currWmo.description} • Observed 7d rainfall: ${observedRain} mm`,
    forecast
  };
};

/**
 * Provider 4: wttr.in JSON API (Keyless emergency live fallback)
 */
const fetchFromWttr = async (lat, lon, district, state) => {
  const response = await axios.get(`https://wttr.in/${lat},${lon}?format=j1`, {
    headers: { 'User-Agent': 'curl/8.0' },
    timeout: 5500
  });

  const cur = response.data?.current_condition?.[0];
  if (!cur) throw new Error('Empty payload from wttr.in');

  const dailyList = (response.data?.weather || []).slice(0, 5);
  const forecast = dailyList.map((d) => ({
    day: formatShortWeekday(d.date),
    tempMax: Number(d.maxtempC ?? cur.temp_C),
    tempMin: Number(d.mintempC ?? Number(cur.temp_C) - 6),
    condition: d.hourly?.[4]?.weatherDesc?.[0]?.value?.trim() || 'Clear',
    rainfallProb: Number(d.hourly?.[4]?.chanceofrain ?? 0)
  }));

  const rainMm = Number(cur.precipMM ?? 0);

  return {
    isMock: false,
    source: `Live Wttr Meteorological Feed (${district}, ${state})`,
    observedAt: new Date().toISOString(),
    district,
    state,
    latitude: lat,
    longitude: lon,
    temperature: Number(cur.temp_C),
    humidity: Number(cur.humidity),
    rainfall: Math.round(rainMm * 10) / 10,
    currentRainfall: Math.round(rainMm * 10) / 10,
    windSpeed: Number(cur.windspeedKmph ?? 0),
    condition: cur.weatherDesc?.[0]?.value?.trim() || 'Clear',
    description: `Live observation (${cur.weatherDesc?.[0]?.value?.trim() || 'Clear'})`,
    forecast
  };
};

/**
 * Fetches live regional weather with 15-minute in-memory caching, in-flight deduplication,
 * and automatic multi-provider failover (OpenWeatherMap -> MET Norway -> Open-Meteo -> wttr.in).
 */
export const fetchWeatherData = async (districtInput, stateInput = 'Karnataka') => {
  const norm = normalizeLocation(districtInput || 'Chikkaballapura', stateInput);
  if (!norm.success) {
    throw new Error(norm.error || 'Invalid district specified for weather lookup');
  }

  const district = norm.district;
  const state = norm.state;
  const cacheKey = `${district.toLowerCase()}|${state.toLowerCase()}`;
  const now = Date.now();

  const cached = weatherCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  const fetchPromise = (async () => {
    const { lat, lon } = await resolveCoordinates(norm);
    const providers = [
      () => fetchFromOpenWeatherMap(lat, lon, district, state),
      () => fetchFromMetNorway(lat, lon, district, state),
      () => fetchFromOpenMeteo(lat, lon, district, state),
      () => fetchFromWttr(lat, lon, district, state)
    ];

    let lastErr = null;
    for (const runProvider of providers) {
      try {
        const result = await runProvider();
        if (result) {
          weatherCache.set(cacheKey, {
            data: result,
            expiresAt: Date.now() + CACHE_TTL_MS,
            staleUntil: Date.now() + STALE_MAX_MS
          });
          return result;
        }
      } catch (err) {
        lastErr = err;
        console.warn(`[Weather Provider Fallback for ${district}] ${err.message}`);
      }
    }

    if (cached && cached.staleUntil > Date.now()) {
      console.warn(`[Weather Cache] Returning recent cached weather for ${district}`);
      return {
        ...cached.data,
        source: `${cached.data.source} (Cached)`
      };
    }

    throw new Error(
      `Unable to fetch live weather for ${district}, ${state} from Weather API (${lastErr?.message || 'Service unreachable'}). Please try again shortly.`
    );
  })();

  inFlightRequests.set(cacheKey, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    inFlightRequests.delete(cacheKey);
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
