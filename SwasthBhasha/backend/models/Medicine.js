const mongoose = require('mongoose');


const MedicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    index: true
  },
  genericName: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  sideEffects: {
    type: String,
    required: true
  },
  translations: {
    type: Map,
    of: {
      name: String,
      genericName: String,
      description: String,
      dosage: String,
      sideEffects: String
    },
    default: {}
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for text search
MedicineSchema.index({ 
  name: 'text', 
  genericName: 'text', 
  description: 'text' 
});

module.exports = mongoose.model('Medicine', MedicineSchema);
