const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  type: { type: String, required: true },
  description: { type: String, required: true },
  size: { type: String },
  quantity: { type: Number, default: 1 },
  material: { type: String },
  due_date: { type: Date },
  price: { type: Number },
  gst_percent: { type: Number, default: 18 },
  total_with_gst: { type: Number },
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
  production_status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  dentist_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Dentist', required: true },
  patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  image: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
