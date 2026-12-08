import fs from 'fs';
import SoilReport from '../models/SoilReport.js';
import FarmerProfile from '../models/FarmerProfile.js';
import { extractSoilReportData } from '../services/geminiExtractionService.js';
import { normalizeSoilParameters } from '../services/soilNormalizationService.js';
import { getLocationSoilProfile, validateSoilValuesForRegion } from '../services/locationSoilService.js';
import { fetchWeatherData } from '../services/weatherApiService.js';

const REGIONAL_ESTIMATABLE_KEYS = [
  { key: 'nitrogen', unit: 'kg/ha' },
  { key: 'phosphorus', unit: 'kg/ha' },
  { key: 'potassium', unit: 'kg/ha' },
  { key: 'ph', unit: 'pH' },
  { key: 'organicCarbon', unit: '%' }
];

const resolveUserRegion = async (userId, requestedDistrict, requestedState) => {
  const profile = await FarmerProfile.findOne({ userId });
  const district = requestedDistrict || profile?.district || 'Chikkaballapura';
  const state = requestedState || profile?.state || 'Karnataka';
  const locSoil = getLocationSoilProfile(district, state);
  return {
    profile,
    district: locSoil.location?.district || district,
    state: locSoil.location?.state || state,
    locSoil
  };
};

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

    // Verify that at least one parameter was genuinely extracted from the uploaded file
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

    // 3. Regional Fallback for Missing Core Parameters (e.g. if pH or N/P/K is absent in report)
    const { district, state, locSoil } = await resolveUserRegion(
      req.user._id,
      req.body?.district,
      req.body?.state
    );
    const regionalProfile = locSoil.soilProfile || {};
    const estimatedFields = [];

    for (const { key, unit } of REGIONAL_ESTIMATABLE_KEYS) {
      const param = normalizedParams[key];
      const isMissing = !param || param.normalizedValue === null || param.normalizedValue === undefined;
      if (isMissing && regionalProfile[key]?.value !== undefined) {
        normalizedParams[key] = {
          value: null, // Preserve honesty: not found in document
          originalUnit: '',
          normalizedValue: regionalProfile[key].value,
          normalizedUnit: regionalProfile[key].unit || unit,
          confidence: 0.65,
          status: 'estimated',
          isManuallyEdited: false
        };
        estimatedFields.push(key);
      }
    }

    // Check extracted values against regional limits; flag anomalies as 'verify'
    const numericMap = {};
    for (const [k, p] of Object.entries(normalizedParams)) {
      if (p && p.normalizedValue !== null && p.normalizedValue !== undefined) {
        numericMap[k] = p.normalizedValue;
      }
    }
    const regionalCheck = validateSoilValuesForRegion(numericMap, district, state);
    if (!regionalCheck.isValid) {
      for (const err of regionalCheck.errors) {
        if (normalizedParams[err.canonicalField]) {
          normalizedParams[err.canonicalField].status = 'verify';
        }
      }
    }

    // 4. Save SoilReport record (including any weather readings printed in the report)
    const soilReport = new SoilReport({
      userId: req.user._id,
      fileName: req.file.originalname || filename,
      filePath: filePath,
      mimeType: mimetype,
      fileSize: size,
      status: 'extracted',
      extractionMethod: extractionResult.source || 'AgriSense Soil Document Engine',
      district,
      state,
      reportWeather: {
        temperature: extractionResult.reportWeather?.temperature ?? null,
        humidity: extractionResult.reportWeather?.humidity ?? null,
        rainfall: extractionResult.reportWeather?.rainfall ?? null
      },
      parameters: normalizedParams
    });
    await soilReport.save();

    let liveWeather = null;
    try {
      liveWeather = await fetchWeatherData(district, state);
    } catch {
      liveWeather = null;
    }

    res.status(201).json({
      success: true,
      message: estimatedFields.length > 0
        ? `Soil report analyzed. Missing field(s) (${estimatedFields.join(', ')}) pre-filled using ${district} regional estimates.`
        : 'Soil laboratory report analyzed and parameters extracted successfully',
      reportId: soilReport._id,
      extractionSource: extractionResult.source,
      district,
      state,
      estimatedFields,
      locationSoilEstimate: regionalProfile,
      liveWeather,
      regionalValidation: regionalCheck,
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
    const { profile, district, state, locSoil } = await resolveUserRegion(
      req.user._id,
      report?.district,
      report?.state
    );

    if (!report) {
      return res.json({
        hasLabReport: false,
        report: null,
        district,
        state,
        locationSoilEstimate: locSoil.soilProfile,
        profile
      });
    }

    res.json({
      hasLabReport: true,
      report,
      district,
      state,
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

    const { district, state, locSoil } = await resolveUserRegion(
      req.user._id,
      req.query?.district || report.district,
      req.query?.state || report.state
    );

    let liveWeather = null;
    try {
      liveWeather = await fetchWeatherData(district, state);
    } catch {
      liveWeather = null;
    }

    const reportObj = typeof report.toObject === 'function' ? report.toObject() : report;
    res.json({
      ...reportObj,
      district,
      state,
      locationSoilEstimate: locSoil.soilProfile,
      liveWeather
    });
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

    const { updatedParameters, district: bodyDistrict, state: bodyState } = req.body;
    const { district, state, locSoil } = await resolveUserRegion(
      req.user._id,
      bodyDistrict || report.district,
      bodyState || report.state
    );

    // Validate edited parameters against regional soil limits before saving
    if (updatedParameters && typeof updatedParameters === 'object') {
      const validation = validateSoilValuesForRegion(updatedParameters, district, state);
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          message: validation.errors[0].message,
          fieldErrors: validation.errors,
          district,
          locationSoilEstimate: locSoil.soilProfile
        });
      }

      for (const [key, val] of Object.entries(updatedParameters)) {
        if (report.parameters[key]) {
          const isEmpty = val === null || val === undefined || val === '';
          const numVal = isEmpty ? null : Number(val);
          if (!isEmpty && isNaN(numVal)) continue;

          const prevNorm = report.parameters[key].normalizedValue;
          const prevStatus = report.parameters[key].status;

          report.parameters[key].normalizedValue = numVal;
          if (isEmpty) {
            report.parameters[key].value = null;
            report.parameters[key].status = 'missing';
          } else if (prevStatus === 'estimated' && prevNorm === numVal && report.parameters[key].value === null) {
            // Preserve 'estimated' status if user kept the auto-filled regional estimate unchanged
            report.parameters[key].status = 'estimated';
          } else if (prevNorm === numVal && prevStatus === 'extracted') {
            report.parameters[key].status = 'extracted';
          } else {
            report.parameters[key].value = numVal;
            report.parameters[key].status = 'edited';
            report.parameters[key].isManuallyEdited = true;
          }
        }
      }
      report.district = district;
      report.state = state;
      report.markModified('parameters');
    }

    await report.save();
    const reportObj = typeof report.toObject === 'function' ? report.toObject() : report;
    res.json({
      message: 'Soil parameters updated successfully',
      report: {
        ...reportObj,
        district,
        state,
        locationSoilEstimate: locSoil.soilProfile
      }
    });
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

    const { district, state, locSoil } = await resolveUserRegion(
      req.user._id,
      req.body?.district || report.district,
      req.body?.state || report.state
    );
    const regionalProfile = locSoil.soilProfile || {};

    // Auto-fill any missing core parameter with that region's estimated value
    let autoEstimated = false;
    for (const { key, unit } of REGIONAL_ESTIMATABLE_KEYS.slice(0, 4)) {
      const currentVal = report.parameters?.[key]?.normalizedValue;
      if (currentVal === null || currentVal === undefined || isNaN(Number(currentVal))) {
        if (regionalProfile[key]?.value !== undefined) {
          report.parameters[key].value = null;
          report.parameters[key].normalizedValue = regionalProfile[key].value;
          report.parameters[key].normalizedUnit = regionalProfile[key].unit || unit;
          report.parameters[key].confidence = 0.65;
          report.parameters[key].status = 'estimated';
          autoEstimated = true;
        }
      }
    }
    if (autoEstimated) {
      report.markModified('parameters');
    }

    const valuesToValidate = {
      nitrogen: report.parameters?.nitrogen?.normalizedValue,
      phosphorus: report.parameters?.phosphorus?.normalizedValue,
      potassium: report.parameters?.potassium?.normalizedValue,
      ph: report.parameters?.ph?.normalizedValue,
      organicCarbon: report.parameters?.organicCarbon?.normalizedValue
    };

    if (
      valuesToValidate.nitrogen === null ||
      valuesToValidate.phosphorus === null ||
      valuesToValidate.potassium === null ||
      valuesToValidate.ph === null
    ) {
      return res.status(400).json({
        message: 'Please provide values for core parameters (Nitrogen, Phosphorus, Potassium, and pH) before confirming for ML recommendation.'
      });
    }

    // Strict Regional Validation before locking data for ML prediction
    const regionalCheck = validateSoilValuesForRegion(valuesToValidate, district, state);
    if (!regionalCheck.isValid) {
      return res.status(400).json({
        success: false,
        message: regionalCheck.errors[0].message,
        fieldErrors: regionalCheck.errors,
        district,
        locationSoilEstimate: regionalProfile
      });
    }

    report.district = district;
    report.state = state;
    report.isConfirmed = true;
    report.confirmedAt = new Date();
    report.status = 'confirmed';
    await report.save();

    res.json({
      message: 'Soil data confirmed and locked for ML model',
      district,
      locationSoilEstimate: regionalProfile,
      report
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
