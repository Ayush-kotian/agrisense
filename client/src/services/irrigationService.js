import api from './api.js';

export const getIrrigationAdvice = async (crop, soilData, district, state) => {
  const response = await api.post('/irrigation/recommend', { crop, soilData, district, state });
  return response.data;
};
