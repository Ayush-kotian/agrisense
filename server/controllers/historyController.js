import AnalysisHistory from '../models/AnalysisHistory.js';

export const saveAnalysisSession = async (req, res) => {
  try {
    const {
      soilReportId,
      location,
      soilData,
      weatherData,
      recommendations,
      xai,
      marketData,
      profitAnalysis,
      irrigation
    } = req.body;

    const historyRecord = new AnalysisHistory({
      userId: req.user._id,
      soilReportId,
      location,
      soilData,
      weatherData,
      recommendations,
      xai,
      marketData,
      profitAnalysis,
      irrigation
    });

    await historyRecord.save();
    res.status(201).json({ message: 'Analysis session saved to history', id: historyRecord._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHistoryList = async (req, res) => {
  try {
    const records = await AnalysisHistory.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-xai.featureImportances');
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSingleHistoryRecord = async (req, res) => {
  try {
    const record = await AnalysisHistory.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ message: 'Analysis record not found' });
    }
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteHistoryRecord = async (req, res) => {
  try {
    const record = await AnalysisHistory.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!record) {
      return res.status(404).json({ message: 'Analysis record not found' });
    }
    res.json({ message: 'Analysis record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
