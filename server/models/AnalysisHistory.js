import mongoose from 'mongoose';

const analysisHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  soilReportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SoilReport'
  },
  location: {
    state: { type: String, default: 'Maharashtra' },
    district: { type: String, default: 'Pune' }
  },
  soilData: {
    N: Number,
    P: Number,
    K: Number,
    ph: Number,
    organicCarbon: Number
  },
  weatherData: {
    temperature: Number,
    humidity: Number,
    rainfall: Number,
    condition: String
  },
  recommendations: [{
    crop: String,
    rank: Number,
    score: Number,
    confidencePercent: Number,
    suitability: String
  }],
  xai: {
    targetCrop: String,
    farmerFriendlyExplanation: String,
    featureImportances: Object
  },
  marketData: [{
    crop: String,
    currentPrice: Number,
    unit: String,
    trend: String
  }],
  profitAnalysis: [{
    crop: String,
    expectedYieldPerHectare: Number,
    expectedPricePerQuintal: Number,
    estimatedCostPerHectare: Number,
    expectedRevenuePerHectare: Number,
    expectedProfitPerHectare: Number,
    suitability: String
  }],
  irrigation: {
    waterRequirement: String,
    recommendation: String,
    reasoning: String
  }
}, { timestamps: true });

export default mongoose.model('AnalysisHistory', analysisHistorySchema);
