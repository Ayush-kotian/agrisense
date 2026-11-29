import { fetchMarketPrices } from './marketApiService.js';

export const calculateProfitMatrix = async (recommendedCrops, farmAreaHectares = 1.0, district = 'Chikkaballapura') => {
  const cropNames = recommendedCrops.map(r => typeof r === 'string' ? r : (r.crop || r.displayName));
  const marketRes = await fetchMarketPrices(cropNames, district);
  const marketMap = new Map(marketRes.prices.map(p => [p.crop.toLowerCase(), p]));

  const comparisonMatrix = recommendedCrops.map((rec, index) => {
    const cropName = typeof rec === 'string' ? rec : (rec.crop || rec.displayName);
    const cropKey = cropName.toLowerCase();
    const mData = marketMap.get(cropKey) || { currentPrice: 3500, yieldPerHectare: 30, costPerHectare: 40000 };

    const expectedYieldPerHectare = mData.yieldPerHectare || 30; // quintals or tons per hectare
    const expectedPricePerQuintal = mData.modalPrice || mData.currentPrice || 3500;   // ₹/quintal
    const estimatedCostPerHectare = mData.costPerHectare || 40000;  // ₹/hectare

    const totalYield = Math.round(expectedYieldPerHectare * farmAreaHectares * 100) / 100;
    const expectedRevenuePerHectare = expectedYieldPerHectare * expectedPricePerQuintal;
    const expectedProfitPerHectare = expectedRevenuePerHectare - estimatedCostPerHectare;

    const totalRevenue = expectedRevenuePerHectare * farmAreaHectares;
    const totalCost = estimatedCostPerHectare * farmAreaHectares;
    const totalProfit = totalRevenue - totalCost;

    return {
      crop: cropName,
      displayName: cropName.charAt(0).toUpperCase() + cropName.slice(1),
      rank: typeof rec === 'object' && rec.rank ? rec.rank : index + 1,
      suitability: typeof rec === 'object' && rec.suitability ? rec.suitability : 'High',
      confidencePercent: typeof rec === 'object' && rec.confidencePercent ? rec.confidencePercent : 85,
      
      // Per Hectare Metrics (Labeled strictly as Estimates)
      expectedYieldPerHectare,
      expectedPricePerQuintal,
      estimatedCostPerHectare,
      expectedRevenuePerHectare,
      expectedProfitPerHectare,

      // Total Farm Scale Metrics
      farmAreaHectares,
      totalYield,
      totalRevenue,
      totalCost,
      totalProfit,
      
      disclaimer: `All profit metrics for ${district} APMC mandi are AI-assisted estimates based on regional mandi market prices and standard cultivation costs.`
    };
  });

  return comparisonMatrix;
};
