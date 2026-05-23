const mongoose = require('mongoose');

const dentistSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  secret_code: { type: String },
  dci_registration: { type: String },
  clinic_name: { type: String },
  gstin: { type: String },
  address: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Dentist', dentistSchema);
