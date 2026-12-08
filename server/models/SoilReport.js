import mongoose from 'mongoose';

const parameterSchema = new mongoose.Schema({
  value: { type: Number, default: null },
  originalUnit: { type: String, default: '' },
  normalizedValue: { type: Number, default: null },
  normalizedUnit: { type: String, default: '' },
  confidence: { type: Number, default: 0.85 },
  status: { type: String, enum: ['extracted', 'verify', 'missing', 'edited', 'estimated'], default: 'extracted' },
  isManuallyEdited: { type: Boolean, default: false }
}, { _id: false });

const soilReportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: { type: String, required: true },
  filePath: { type: String, required: true },
  mimeType: { type: String, required: true },
  fileSize: { type: Number },
  status: {
    type: String,
    enum: ['uploaded', 'processing', 'extracted', 'confirmed', 'failed'],
    default: 'uploaded'
  },
  extractionMethod: { type: String, default: 'Gemini Multimodal Document AI' },
  district: { type: String, default: 'Chikkaballapura' },
  state: { type: String, default: 'Karnataka' },
  reportWeather: {
    temperature: { type: Number, default: null },
    humidity: { type: Number, default: null },
    rainfall: { type: Number, default: null }
  },
  parameters: {
    nitrogen: { type: parameterSchema, default: () => ({}) },
    phosphorus: { type: parameterSchema, default: () => ({}) },
    potassium: { type: parameterSchema, default: () => ({}) },
    ph: { type: parameterSchema, default: () => ({}) },
    organicCarbon: { type: parameterSchema, default: () => ({}) },
    organicMatter: { type: parameterSchema, default: () => ({}) },
    sulphur: { type: parameterSchema, default: () => ({}) },
    calcium: { type: parameterSchema, default: () => ({}) },
    magnesium: { type: parameterSchema, default: () => ({}) },
    iron: { type: parameterSchema, default: () => ({}) },
    zinc: { type: parameterSchema, default: () => ({}) },
    boron: { type: parameterSchema, default: () => ({}) },
    manganese: { type: parameterSchema, default: () => ({}) },
    copper: { type: parameterSchema, default: () => ({}) }
  },
  isConfirmed: { type: Boolean, default: false },
  confirmedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model('SoilReport', soilReportSchema);
