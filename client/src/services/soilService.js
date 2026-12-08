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

export const getSoilReport = async (reportId, district) => {
  const query = district ? `?district=${encodeURIComponent(district)}` : '';
  const response = await api.get(`/soil/${reportId}${query}`);
  return response.data;
};

export const updateSoilParameters = async (reportId, updatedParameters, district) => {
  const response = await api.put(`/soil/${reportId}`, { updatedParameters, district });
  return response.data;
};

export const confirmSoilData = async (reportId, district) => {
  const response = await api.post(`/soil/${reportId}/confirm`, { district });
  return response.data;
};
