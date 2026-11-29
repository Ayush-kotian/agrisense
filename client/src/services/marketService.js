import api from './api.js';

export const getMarketPrices = async (crops, district) => {
  const response = await api.get('/market/prices', { params: { crops: crops?.join(','), district } });
  return response.data;
};

export const getMarketTrends = async (crop, district) => {
  const response = await api.get('/market/trends', { params: { crop, district } });
  return response.data;
};
