import { normalizeLocation, getSupportedKarnatakaDistricts } from '../services/locationService.js';
import { getLocationSoilProfile } from '../services/locationSoilService.js';

export const getDistrictsList = (req, res) => {
  const districts = getSupportedKarnatakaDistricts();
  res.json({
    success: true,
    state: 'Karnataka',
    districts
  });
};

export const getSoilProfileForLocation = (req, res) => {
  const district = req.query.district || 'Chikkaballapura';
  const state = req.query.state || 'Karnataka';

  const profile = getLocationSoilProfile(district, state);
  res.json(profile);
};
