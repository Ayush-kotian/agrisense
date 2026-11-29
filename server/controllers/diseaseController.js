import fs from 'fs';
import DiseaseDiagnosis from '../models/DiseaseDiagnosis.js';
import { detectPlantDisease } from '../services/diseaseDetectionService.js';

/**
 * Upload and detect crop disease from leaf photo
 * POST /api/disease/detect
 */
export const detectDisease = async (req, res) => {
  let uploadedFilePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No leaf image uploaded. Please upload a clear JPG, PNG, or WEBP photo of the crop leaf.'
      });
    }

    uploadedFilePath = req.file.path;
    const { cropHint } = req.body;

    const analysis = await detectPlantDisease({
      filePath: uploadedFilePath,
      mimeType: req.file.mimetype,
      cropHint: cropHint || ''
    });

    // Handle non-plant image rejection
    if (!analysis.is_plant) {
      if (fs.existsSync(uploadedFilePath)) {
        try { fs.unlinkSync(uploadedFilePath); } catch (e) {}
      }
      return res.status(400).json({
        success: false,
        message: analysis.error || 'The uploaded photograph does not appear to be an agricultural plant leaf or crop canopy.'
      });
    }

    // Save diagnosis to user history in MongoDB if user is authenticated
    const relativeImageUrl = `/uploads/diseases/${req.file.filename}`;

    const diagnosisRecord = new DiseaseDiagnosis({
      userId: req.user?._id || null,
      crop: analysis.crop,
      diseaseName: analysis.diseaseName,
      pathogen: analysis.pathogen,
      isHealthy: analysis.isHealthy,
      confidence: analysis.confidence,
      severity: analysis.severity,
      metrics: analysis.metrics,
      symptoms: analysis.symptoms,
      causes: analysis.causes,
      treatment: analysis.treatment,
      imagePath: uploadedFilePath,
      imageUrl: relativeImageUrl,
      diagnosisSource: analysis.diagnosisSource
    });

    await diagnosisRecord.save();

    return res.status(200).json({
      success: true,
      diagnosis: diagnosisRecord
    });

  } catch (error) {
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      try { fs.unlinkSync(uploadedFilePath); } catch (e) {}
    }
    console.error('[DiseaseController] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'An error occurred during plant disease diagnosis.'
    });
  }
};

/**
 * Get diagnosis history for authenticated user
 * GET /api/disease/history
 */
export const getDiseaseHistory = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(200).json({
        success: true,
        count: 0,
        history: []
      });
    }

    const history = await DiseaseDiagnosis.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    console.error('[DiseaseController] History error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve disease diagnosis history.'
    });
  }
};

/**
 * Get single diagnosis by ID
 * GET /api/disease/:id
 */
export const getDiseaseDiagnosisById = async (req, res) => {
  try {
    const diagnosis = await DiseaseDiagnosis.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!diagnosis) {
      return res.status(404).json({
        success: false,
        message: 'Disease diagnosis record not found.'
      });
    }

    return res.status(200).json({
      success: true,
      diagnosis
    });
  } catch (error) {
    console.error('[DiseaseController] Single record error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch diagnosis record.'
    });
  }
};
