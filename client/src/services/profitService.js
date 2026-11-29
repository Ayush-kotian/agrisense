import api from './api.js';

export const calculateProfitability = async (crops, farmAreaHectares, district, state) => {
  const response = await api.post('/profit/calculate', { crops, farmAreaHectares, district, state });
  return response.data;
};
