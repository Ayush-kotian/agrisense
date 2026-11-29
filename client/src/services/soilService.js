import api from './api.js';

export const uploadSoilReport = async (file) => {
  const formData = new FormData();
  formData.append('soilReport', file);
  const response = await api.post('/soil/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const getLatestSoilReport = async () => {
  const response = await api.get('/soil/latest');
  return response.data;
};

export const getSoilReport = async (reportId) => {
  const response = await api.get(`/soil/${reportId}`);
  return response.data;
};

export const updateSoilParameters = async (reportId, updatedParameters) => {
  const response = await api.put(`/soil/${reportId}`, { updatedParameters });
  return response.data;
};

export const confirmSoilData = async (reportId) => {
  const response = await api.post(`/soil/${reportId}/confirm`);
  return response.data;
};
