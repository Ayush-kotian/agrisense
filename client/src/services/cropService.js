import api from './api.js';

export const recommendCrops = async (inputData) => {
  const response = await api.post('/crop/recommend', inputData);
  return response.data;
};

export const getXaiExplanation = async (inputData) => {
  const response = await api.post('/crop/explain', inputData);
  return response.data;
};
