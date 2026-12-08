import FarmerProfile from '../models/FarmerProfile.js';
import User from '../models/User.js';
import { normalizeLocation } from '../services/locationService.js';
import { getLocationSoilProfile } from '../services/locationSoilService.js';

export const getProfile = async (req, res) => {
  try {
    let profile = await FarmerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      const loc = normalizeLocation('Chikkaballapura', 'Karnataka');
      const soilEst = getLocationSoilProfile('Chikkaballapura', 'Karnataka');
      profile = await FarmerProfile.create({
        userId: req.user._id,
        state: loc.state,
        district: loc.district,
        latitude: loc.latitude,
        longitude: loc.longitude,
        soilType: soilEst.soilProfile.soilType.value,
        soilTypeSource: 'location_estimated',
        soilColor: soilEst.soilProfile.soilColor.value,
        soilColorSource: 'location_estimated'
      });
    }
    
    // Return profile enriched with location soil estimate if user has not overridden
    const locSoil = getLocationSoilProfile(profile.district, profile.state);
    
    res.json({
      profile,
      locationSoilEstimate: locSoil.soilProfile
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, state, district, village, farmAreaHectares, soilType, soilColor, soilColorSource, soilTypeSource } = req.body;

    if (name) {
      await User.findByIdAndUpdate(req.user._id, { name });
    }

    let profile = await FarmerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new FarmerProfile({ userId: req.user._id });
    }

    if (district || state) {
      const loc = normalizeLocation(district || profile.district || 'Chikkaballapura', state || profile.state || 'Karnataka');
      if (!loc.success) {
        return res.status(400).json({ message: loc.error });
      }
      profile.state = loc.state;
      profile.district = loc.district;
      profile.latitude = loc.latitude;
      profile.longitude = loc.longitude;

      // If soil type/color hasn't been manually overridden by the user, update estimated soil profile
      if (!profile.soilColorSource || profile.soilColorSource === 'location_estimated') {
        const estSoil = getLocationSoilProfile(loc.district, loc.state);
        profile.soilType = estSoil.soilProfile.soilType.value;
        profile.soilTypeSource = 'location_estimated';
        profile.soilColor = estSoil.soilProfile.soilColor.value;
        profile.soilColorSource = 'location_estimated';
      }
    }

    profile.phone = phone !== undefined ? phone : profile.phone;
    profile.village = village !== undefined ? village : profile.village;
    profile.farmAreaHectares = farmAreaHectares !== undefined ? farmAreaHectares : profile.farmAreaHectares;

    // Handle Manual Overrides
    if (soilType !== undefined) {
      profile.soilType = soilType;
      profile.soilTypeSource = soilTypeSource || 'user_override';
    }

    if (soilColor !== undefined) {
      profile.soilColor = soilColor;
      profile.soilColorSource = soilColorSource || 'user_override';
    }

    await profile.save();

    const locSoil = getLocationSoilProfile(profile.district, profile.state);

    res.json({
      message: 'Profile updated successfully',
      profile,
      locationSoilEstimate: locSoil.soilProfile
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
