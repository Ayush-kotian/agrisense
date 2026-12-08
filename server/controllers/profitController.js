import { calculateProfitMatrix } from '../services/profitCalculationService.js';
import { getRegionalCropCandidates } from '../services/regionalCropService.js';
import { normalizeLocation } from '../services/locationService.js';
import FarmerProfile from '../models/FarmerProfile.js';

export const calculateProfitability = async (req, res) => {
  try {
    let { crops, farmAreaHectares, district, state } = req.body;

    let area = farmAreaHectares;
    if (!area) {
      const profile = await FarmerProfile.findOne({ userId: req.user._id });
      area = profile ? profile.farmAreaHectares : 2.5;
      if (!district) district = profile ? profile.district : 'Chikkaballapura';
      if (!state) state = profile ? profile.state : 'Karnataka';
    }

    const norm = normalizeLocation(district || 'Chikkaballapura', state || 'Karnataka');
    if (!norm.success) {
      return res.status(400).json({ success: false, message: norm.error });
    }

    // If no custom crops passed, load the district's real regional crops
    let inputCrops = crops;
    if (!inputCrops || inputCrops.length === 0) {
      const regionalData = getRegionalCropCandidates(norm.district, norm.state);
      inputCrops = regionalData.primaryRegionalCrops.slice(0, 6).map((rc, idx) => ({
        crop: rc.crop,
        displayName: rc.crop.charAt(0).toUpperCase() + rc.crop.slice(1),
        rank: idx + 1,
        suitability: rc.suitability || 'High',
        confidencePercent: 85 - (idx * 5)
      }));
    }

    const matrix = await calculateProfitMatrix(inputCrops, area, norm.district);
    res.json({
      success: true,
      district: norm.district,
      state: norm.state,
      farmAreaHectares: area,
      profitMatrix: matrix
    });
  } catch (error) {
    console.error('[Profit Controller Error]', error);
    res.status(500).json({ message: error.message });
  }
};
