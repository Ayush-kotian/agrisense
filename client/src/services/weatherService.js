import api from './api.js';

export const getWeatherCurrent = async (district, state) => {
  const response = await api.get('/weather/current', { params: { district, state } });
  return response.data;
};

export const getWeatherForecast = async (district, state) => {
  const response = await api.get('/weather/forecast', { params: { district, state } });
  return response.data;
};
