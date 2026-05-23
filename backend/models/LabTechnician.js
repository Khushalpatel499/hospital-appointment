const mongoose = require('mongoose');

const labTechnicianSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  secret_code: { type: String },
  lab_name: { type: String },
  gstin: { type: String },
  address: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('LabTechnician', labTechnicianSchema);
