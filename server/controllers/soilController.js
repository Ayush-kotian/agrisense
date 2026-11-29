import fs from 'fs';
import SoilReport from '../models/SoilReport.js';
import FarmerProfile from '../models/FarmerProfile.js';
import { extractSoilReportData } from '../services/geminiExtractionService.js';
import { normalizeSoilParameters } from '../services/soilNormalizationService.js';
import { getLocationSoilProfile } from '../services/locationSoilService.js';

export const uploadAndProcessSoilReport = async (req, res) => {
  let uploadedFilePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No soil lab report file uploaded' });
    }

    const { filename, path: filePath, mimetype, size } = req.file;
    uploadedFilePath = filePath;

    // 1. Perform AI & Document Soil Report Extraction with Strict Validation
    const extractionResult = await extractSoilReportData(filePath, mimetype);

    if (!extractionResult.isValid) {
      // Clean up uploaded invalid file immediately
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch {}
      }

      return res.status(400).json({
        success: false,
        message: extractionResult.reason || 'Invalid Document: The uploaded file does not contain valid soil test laboratory data.'
      });
    }

    // 2. Perform Unit Normalization on REAL extracted parameters
    const normalizedParams = normalizeSoilParameters(extractionResult.data);

    // Verify that at least one parameter was successfully extracted
    const hasExtractedParams = Object.values(normalizedParams).some(
      p => p && (p.status === 'extracted' || p.status === 'verify') && p.normalizedValue !== null
    );

    if (!hasExtractedParams) {
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch {}
      }
      return res.status(400).json({
        success: false,
        message: 'No verifiable soil parameters could be extracted from this document. Please upload a clear soil laboratory test report.'
      });
    }

    // 3. Save SoilReport record
    const soilReport = new SoilReport({
      userId: req.user._id,
      fileName: req.file.originalname || filename,
      filePath: filePath,
      mimeType: mimetype,
      fileSize: size,
      status: 'extracted',
      extractionMethod: extractionResult.source || 'AgriSense Soil Document Engine',
      parameters: normalizedParams
    });
    await soilReport.save();

    res.status(201).json({
      success: true,
      message: 'Soil laboratory report analyzed and parameters extracted successfully',
      reportId: soilReport._id,
      extractionSource: extractionResult.source,
      report: soilReport
    });
  } catch (error) {
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      try { fs.unlinkSync(uploadedFilePath); } catch {}
    }
    console.error('[Soil Upload Controller Error]', error);
    res.status(500).json({ message: error.message || 'Failed to process soil report' });
  }
};

export const getLatestSoilReport = async (req, res) => {
  try {
    const report = await SoilReport.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    const profile = await FarmerProfile.findOne({ userId: req.user._id });

    const district = profile ? profile.district : 'Chikkaballapura';
    const state = profile ? profile.state : 'Karnataka';
    const locSoil = getLocationSoilProfile(district, state);

    if (!report) {
      return res.json({
        hasLabReport: false,
        report: null,
        locationSoilEstimate: locSoil.soilProfile,
        profile
      });
    }

    res.json({
      hasLabReport: true,
      report,
      locationSoilEstimate: locSoil.soilProfile,
      profile
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSoilReport = async (req, res) => {
  try {
    const report = await SoilReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ message: 'Soil report not found or access denied' });
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSoilParameters = async (req, res) => {
  try {
    const report = await SoilReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ message: 'Soil report not found or access denied' });
    }

    const { updatedParameters } = req.body;

    if (updatedParameters && typeof updatedParameters === 'object') {
      for (const [key, val] of Object.entries(updatedParameters)) {
        if (report.parameters[key]) {
          const isEmpty = val === null || val === undefined || val === '';
          const numVal = isEmpty ? null : Number(val);
          report.parameters[key].value = numVal;
          report.parameters[key].normalizedValue = numVal;
          report.parameters[key].status = isEmpty ? 'missing' : 'edited';
          report.parameters[key].isManuallyEdited = true;
        }
      }
    }

    await report.save();
    res.json({ message: 'Soil parameters updated successfully', report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const confirmSoilData = async (req, res) => {
  try {
    const report = await SoilReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ message: 'Soil report not found or access denied' });
    }

    // Validate that required core macronutrients and pH have values before locking
    const n = report.parameters?.nitrogen?.normalizedValue;
    const p = report.parameters?.phosphorus?.normalizedValue;
    const k = report.parameters?.potassium?.normalizedValue;
    const ph = report.parameters?.ph?.normalizedValue;

    if (n === null || p === null || k === null || ph === null) {
      return res.status(400).json({
        message: 'Please provide values for core parameters (Nitrogen, Phosphorus, Potassium, and pH) before confirming for ML recommendation.'
      });
    }

    report.isConfirmed = true;
    report.confirmedAt = new Date();
    report.status = 'confirmed';
    await report.save();

    res.json({ message: 'Soil data confirmed and locked for ML model', report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
