import { fetchMarketPrices, getMarketHistoryAndTrends } from '../services/marketApiService.js';
import { getRegionalCropCandidates } from '../services/regionalCropService.js';
import { normalizeLocation } from '../services/locationService.js';

export const getMarketPrices = async (req, res) => {
  try {
    const cropsParam = req.query.crops;
    const districtInput = req.query.district || 'Chikkaballapura';

    const norm = normalizeLocation(districtInput, 'Karnataka');
    if (!norm.success) {
      return res.status(400).json({ success: false, message: norm.error });
    }
    let cropsList = [];

    if (cropsParam && cropsParam.trim().length > 0) {
      cropsList = cropsParam.split(',').map(c => c.trim()).filter(Boolean);
    } else {
      // Fetch the district's actual regional crops
      const regionalData = getRegionalCropCandidates(norm.district, 'Karnataka');
      cropsList = regionalData.primaryRegionalCrops.map(rc => rc.crop);
    }

    const result = await fetchMarketPrices(cropsList, norm.district);
    res.json(result);
  } catch (error) {
    console.error('[Market Controller Error]', error);
    res.status(500).json({ message: error.message });
  }
};

export const getMarketTrends = async (req, res) => {
  try {
    const districtInput = req.query.district || 'Chikkaballapura';
    const norm = normalizeLocation(districtInput, 'Karnataka');
    if (!norm.success) {
      return res.status(400).json({ success: false, message: norm.error });
    }

    let crop = req.query.crop;
    if (!crop || crop === 'undefined') {
      const regionalData = getRegionalCropCandidates(norm.district, 'Karnataka');
      crop = regionalData.primaryRegionalCrops[0]?.crop || 'ragi';
    }

    const result = await getMarketHistoryAndTrends(crop, norm.district);
    res.json(result);
  } catch (error) {
    console.error('[Market Trends Error]', error);
    res.status(500).json({ message: error.message });
  }
};
