import api from './api.js';

export const saveAnalysis = async (analysisData) => {
  const response = await api.post('/history', analysisData);
  return response.data;
};

export const getHistoryList = async () => {
  const response = await api.get('/history');
  return response.data;
};

export const getHistoryDetail = async (id) => {
  const response = await api.get(`/history/${id}`);
  return response.data;
};

export const deleteHistory = async (id) => {
  const response = await api.delete(`/history/${id}`);
  return response.data;
};
