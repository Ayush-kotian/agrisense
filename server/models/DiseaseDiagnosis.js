import mongoose from 'mongoose';

const diseaseDiagnosisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  crop: {
    type: String,
    required: true
  },
  diseaseName: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  pathogen: {
    type: String,
    default: ''
  },
  isHealthy: {
    type: Boolean,
    default: false
  },
  confidence: {
    type: Number,
    required: false,
    default: null
  },
  severity: {
    type: String,
    enum: ['Healthy', 'Mild', 'Moderate', 'Severe', 'Mild Infection', 'Moderate Infection', 'Severe Infection'],
    default: 'Moderate Infection'
  },
  severityLabel: {
    type: String,
    default: 'Moderate Infection'
  },
  damagedPercent: {
    type: Number,
    default: 0
  },
  metrics: {
    necroticLesionPercent: { type: Number, default: 0 },
    chlorosisPercent: { type: Number, default: 0 },
    damagedPercent: { type: Number, default: 0 }
  },
  symptoms: {
    type: String,
    default: ''
  },
  causes: {
    type: String,
    default: ''
  },
  treatment: {
    organic: { type: String, default: '' },
    chemical: { type: String, default: '' },
    preventive: { type: String, default: '' }
  },
  imagePath: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  diagnosisSource: {
    type: String,
    default: 'Gemini Vision + OpenCV Spectral CV'
  }
}, { timestamps: true });

export default mongoose.model('DiseaseDiagnosis', diseaseDiagnosisSchema);
