import mongoose from 'mongoose';

const farmerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  phone: { type: String, default: '' },
  state: { type: String, default: 'Karnataka' },
  district: { type: String, default: 'Chikkaballapura' },
  village: { type: String, default: '' },
  latitude: { type: Number, default: 13.4355 },
  longitude: { type: Number, default: 77.7315 },
  farmAreaHectares: { type: Number, default: 2.5 },
  soilType: { type: String, default: 'Red Loamy & Sandy Clay Soil' },
  soilTypeSource: {
    type: String,
    enum: ['location_estimated', 'user_override', 'lab_report'],
    default: 'location_estimated'
  },
  soilColor: { type: String, default: 'Reddish Brown' },
  soilColorSource: {
    type: String,
    enum: ['location_estimated', 'user_override', 'lab_report'],
    default: 'location_estimated'
  },
  preferredCrops: [{ type: String }]
}, { timestamps: true });

export default mongoose.model('FarmerProfile', farmerProfileSchema);
