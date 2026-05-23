const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const PDFDocument = require('pdfkit');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const Dentist = require('./models/Dentist');
const LabTechnician = require('./models/LabTechnician');
const Patient = require('./models/Patient');
const Order = require('./models/Order');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access token required' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

// Socket.io
io.on('connection', (socket) => {
  socket.on('join', (userId) => socket.join(`user_${userId}`));
  socket.on('disconnect', () => {});
});

// ============== Registration ==============

app.post('/api/register/dentist', async (req, res) => {
  const { name, email, phone, password, dci_registration, clinic_name, gstin, address } = req.body;
  if (!name || !email || !password || !phone) return res.status(400).json({ message: 'Name, email, phone and password are required' });

  try {
    const exists = await Dentist.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const secretCode = Math.random().toString(36).substring(2, 12).toUpperCase();

    await Dentist.create({ name, email, phone, password: hashedPassword, secret_code: secretCode, dci_registration, clinic_name, gstin, address });
    res.status(201).json({ message: 'Registration successful. Save your secret code for password reset.', secretCode });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/register/lab', async (req, res) => {
  const { name, email, phone, password, lab_name, gstin, address } = req.body;
  if (!name || !email || !password || !phone) return res.status(400).json({ message: 'Name, email, phone and password are required' });

  try {
    const exists = await LabTechnician.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const secretCode = Math.random().toString(36).substring(2, 12).toUpperCase();

    await LabTechnician.create({ name, email, phone, password: hashedPassword, secret_code: secretCode, lab_name, gstin, address });
    res.status(201).json({ message: 'Registration successful. Save your secret code for password reset.', secretCode });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ============== Authentication ==============

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await Dentist.findOne({ email });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const token = jwt.sign({ id: user._id, email: user.email, role: 'dentist' }, process.env.JWT_SECRET, { expiresIn: '24h' });
    const { password: _, secret_code: __, ...userData } = user.toObject();
    res.json({ success: true, message: 'Login successful', token, user: { ...userData, id: user._id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/login-lab', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await LabTechnician.findOne({ email });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const token = jwt.sign({ id: user._id, email: user.email, role: 'lab_technician' }, process.env.JWT_SECRET, { expiresIn: '24h' });
    const { password: _, secret_code: __, ...userData } = user.toObject();
    res.json({ success: true, message: 'Login successful', token, user: { ...userData, id: user._id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============== Password Reset ==============

app.post('/api/reset-password', async (req, res) => {
  const { email, secretCode, newPassword } = req.body;
  try {
    const user = await Dentist.findOne({ email });
    if (!user) return res.status(404).json({ message: 'Email not found' });
    if (user.secret_code !== secretCode) return res.status(400).json({ message: 'Invalid secret code' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/reset-password-lab', async (req, res) => {
  const { email, secretCode, newPassword } = req.body;
  try {
    const user = await LabTechnician.findOne({ email });
    if (!user) return res.status(404).json({ message: 'Email not found' });
    if (user.secret_code !== secretCode) return res.status(400).json({ message: 'Invalid secret code' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ============== Patients CRUD ==============

app.get('/api/patients', authenticateToken, async (req, res) => {
  try {
    const patients = await Patient.find();
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching patients' });
  }
});

app.post('/api/patients', authenticateToken, async (req, res) => {
  const { name, age, email, phone, gender } = req.body;
  if (!name || !age || !phone) return res.status(400).json({ error: 'Name, age and phone are required' });

  try {
    const patient = await Patient.create({ name, age, email, phone, gender });
    res.status(201).json({ patient });
  } catch (err) {
    res.status(500).json({ error: 'Error adding patient' });
  }
});

app.put('/api/patients/:id', authenticateToken, async (req, res) => {
  const { name, age, email, phone, gender } = req.body;
  if (!name || !age || !phone) return res.status(400).json({ error: 'Name, age and phone are required' });

  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, { name, age, email, phone, gender }, { new: true });
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json({ message: 'Patient updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Error updating patient' });
  }
});

app.delete('/api/patients/:id', authenticateToken, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Error deleting patient' });
  }
});

// ============== Orders Management ==============

app.get('/api/orders/:dentistId', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ dentist_id: req.params.dentistId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/orders', authenticateToken, upload.single('image'), async (req, res) => {
  const { type, description, size, quantity, material, due_date, price, dentist_id, patient_id, gst_percent } = req.body;
  const image = req.file ? req.file.filename : null;
  const gst = gst_percent || 18;
  const total_with_gst = price ? parseFloat(price) + (parseFloat(price) * gst / 100) : null;

  try {
    const order = await Order.create({
      type, description, size, quantity, material, due_date, price,
      gst_percent: gst, total_with_gst, dentist_id, patient_id: patient_id || undefined, image
    });

    io.emit('new_order', { message: `New order received: ${type}`, orderId: order._id });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Error adding order' });
  }
});

app.put('/api/orders/:orderId/status', authenticateToken, async (req, res) => {
  const { orderId } = req.params;
  const { status, price, gst_percent } = req.body;
  const gst = gst_percent || 18;
  const total_with_gst = price ? parseFloat(price) + (parseFloat(price) * gst / 100) : null;

  try {
    const order = await Order.findByIdAndUpdate(orderId, { status, price, gst_percent: gst, total_with_gst }, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    io.to(`user_${order.dentist_id}`).emit('order_status_update', {
      message: `Your order #${orderId} has been ${status}`, orderId, status
    });

    res.json({ message: `Order ${status}`, id: orderId });
  } catch (err) {
    res.status(500).json({ error: 'Error updating order' });
  }
});

app.get('/api/orders/status/pending', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Pending' }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/orders/status/accepted', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Accepted' }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/orders/:id/production', authenticateToken, async (req, res) => {
  const { production_status } = req.body;
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { production_status }, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    io.to(`user_${order.dentist_id}`).emit('production_update', {
      message: `Order #${req.params.id} is now: ${production_status}`, orderId: req.params.id, production_status
    });

    res.json({ message: 'Production status updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ============== Dashboard / Analytics ==============

app.get('/api/dashboard/dentist/:id', authenticateToken, async (req, res) => {
  const dentistId = req.params.id;
  try {
    const [totalOrders, pendingOrders, acceptedOrders, completedOrders, totalPatients, totalSpentResult, monthlyOrders] = await Promise.all([
      Order.countDocuments({ dentist_id: dentistId }),
      Order.countDocuments({ dentist_id: dentistId, status: 'Pending' }),
      Order.countDocuments({ dentist_id: dentistId, status: 'Accepted' }),
      Order.countDocuments({ dentist_id: dentistId, production_status: 'Completed' }),
      Patient.countDocuments(),
      Order.aggregate([{ $match: { dentist_id: new mongoose.Types.ObjectId(dentistId), status: 'Accepted' } }, { $group: { _id: null, total: { $sum: '$total_with_gst' } } }]),
      Order.aggregate([
        { $match: { dentist_id: new mongoose.Types.ObjectId(dentistId), createdAt: { $gte: new Date(new Date().getFullYear(), 0, 1) } } },
        { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      totalOrders: { count: totalOrders },
      pendingOrders: { count: pendingOrders },
      acceptedOrders: { count: acceptedOrders },
      completedOrders: { count: completedOrders },
      totalPatients: { count: totalPatients },
      totalSpent: { total: totalSpentResult[0]?.total || 0 },
      monthlyOrders: monthlyOrders.map(m => ({ month: m._id, count: m.count }))
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/dashboard/lab', authenticateToken, async (req, res) => {
  try {
    const [totalOrders, pendingOrders, inProgressOrders, completedOrders, totalRevenueResult, monthlyRevenue] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      Order.countDocuments({ production_status: 'In Progress' }),
      Order.countDocuments({ production_status: 'Completed' }),
      Order.aggregate([{ $match: { status: 'Accepted' } }, { $group: { _id: null, total: { $sum: '$total_with_gst' } } }]),
      Order.aggregate([
        { $match: { status: 'Accepted', createdAt: { $gte: new Date(new Date().getFullYear(), 0, 1) } } },
        { $group: { _id: { $month: '$createdAt' }, revenue: { $sum: '$total_with_gst' } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      totalOrders: { count: totalOrders },
      pendingOrders: { count: pendingOrders },
      inProgressOrders: { count: inProgressOrders },
      completedOrders: { count: completedOrders },
      totalRevenue: { total: totalRevenueResult[0]?.total || 0 },
      monthlyRevenue: monthlyRevenue.map(m => ({ month: m._id, revenue: m.revenue }))
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ============== Invoices ==============

app.get('/api/invoices', authenticateToken, async (req, res) => {
  const { startDate, endDate } = req.query;
  if (!startDate || !endDate) return res.status(400).json({ error: 'Start date and end date are required' });

  try {
    const orders = await Order.find({
      status: 'Accepted',
      createdAt: { $gte: new Date(startDate), $lte: new Date(endDate + 'T23:59:59') }
    });
    if (orders.length === 0) return res.status(404).json({ message: 'No orders found in this period' });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/generate-pdf', authenticateToken, (req, res) => {
  const { orders, total, dentist } = req.body;
  const doc = new PDFDocument({ margin: 50 });

  const formattedDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

  doc.fontSize(22).font('Helvetica-Bold').text('TAX INVOICE', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica').text(`Invoice Date: ${formattedDate}`, { align: 'right' });
  doc.moveDown(1);

  doc.fontSize(11).font('Helvetica-Bold').text('Bill To:');
  doc.fontSize(10).font('Helvetica');
  doc.text(`Dr. ${dentist?.name || 'Dentist Name'}`);
  doc.text(`Clinic: ${dentist?.clinic_name || ''}`);
  doc.text(`GSTIN: ${dentist?.gstin || 'N/A'}`);
  doc.text(`Phone: ${dentist?.phone || ''}`);
  doc.text(`Address: ${dentist?.address || ''}`);
  doc.moveDown(1);

  doc.fontSize(12).font('Helvetica-Bold').text('Order Details', { underline: true });
  doc.moveDown(0.5);

  const tableTop = doc.y;
  const tableLeft = 50;
  const rowHeight = 20;
  const columnWidths = [120, 130, 80, 80, 90];
  const headers = ['Type', 'Description', 'Date', 'Price (Rs.)', 'Total+GST (Rs.)'];

  doc.fontSize(9).font('Helvetica-Bold');
  headers.forEach((header, i) => {
    const x = tableLeft + columnWidths.slice(0, i).reduce((a, b) => a + b, 0);
    doc.rect(x, tableTop, columnWidths[i], rowHeight).stroke();
    doc.text(header, x + 4, tableTop + 5, { width: columnWidths[i] - 8 });
  });

  doc.font('Helvetica').fontSize(9);
  orders.forEach((order, index) => {
    const yPos = tableTop + (index + 1) * rowHeight;
    const row = [
      order.type,
      order.description,
      new Date(order.createdAt || order.creation_date).toLocaleDateString('en-IN'),
      `${order.price}`,
      `${order.total_with_gst || order.price}`
    ];
    row.forEach((cell, colIndex) => {
      const x = tableLeft + columnWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
      doc.rect(x, yPos, columnWidths[colIndex], rowHeight).stroke();
      doc.text(cell, x + 4, yPos + 5, { width: columnWidths[colIndex] - 8 });
    });
  });

  doc.moveDown(2);
  doc.fontSize(11).font('Helvetica-Bold');
  doc.text(`Subtotal: Rs.${total}`, { align: 'right' });
  doc.text(`CGST (9%): Rs.${(total * 0.09).toFixed(2)}`, { align: 'right' });
  doc.text(`SGST (9%): Rs.${(total * 0.09).toFixed(2)}`, { align: 'right' });
  doc.text(`Grand Total: Rs.${(total * 1.18).toFixed(2)}`, { align: 'right' });
  doc.moveDown(2);
  doc.fontSize(9).font('Helvetica').text('This is a computer-generated invoice and does not require a signature.', { align: 'center' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=invoice.pdf');
  doc.pipe(res);
  doc.end();
});

// Start server
server.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
