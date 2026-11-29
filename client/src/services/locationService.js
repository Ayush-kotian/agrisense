import api from './api.js';

export const getDistricts = async () => {
  const response = await api.get('/location/districts');
  return response.data;
};

export const getSoilProfileForLocation = async (district, state = 'Karnataka') => {
  const response = await api.get('/location/soil-profile', { params: { district, state } });
  return response.data;
};
