import api from './api.js';

export const detectCropDisease = async (formData) => {
  const response = await api.post('/disease/detect', formData);
  return response.data;
};

export const getDiseaseHistory = async () => {
  const response = await api.get('/disease/history');
  return response.data;
};

export const getDiseaseDiagnosisById = async (id) => {
  const response = await api.get(`/disease/${id}`);
  return response.data;
};
