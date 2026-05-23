import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = 'http://localhost:3001';

export default function DentistOrders() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: '', description: '', size: '', quantity: 1, material: '', due_date: '', price: '', patient_id: '' });
  const [image, setImage] = useState(null);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (user) {
      axios.get(`${API}/api/orders/${user.id}`, { headers }).then(res => setOrders(res.data));
      axios.get(`${API}/api/patients`, { headers }).then(res => setPatients(res.data));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(form).forEach(key => formData.append(key, form[key]));
    formData.append('dentist_id', user.id);
    if (image) formData.append('image', image);

    try {
      await axios.post(`${API}/api/orders`, formData, { headers: { ...headers, 'Content-Type': 'multipart/form-data' } });
      setShowForm(false);
      setForm({ type: '', description: '', size: '', quantity: 1, material: '', due_date: '', price: '', patient_id: '' });
      setImage(null);
      const res = await axios.get(`${API}/api/orders/${user.id}`, { headers });
      setOrders(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Error creating order');
    }
  };

  const getStatusColor = (status) => {
    if (status === 'Accepted') return '#10b981';
    if (status === 'Rejected') return '#ef4444';
    return '#f59e0b';
  };

  const getProductionColor = (status) => {
    if (status === 'Completed') return '#10b981';
    if (status === 'In Progress') return '#8b5cf6';
    return '#9ca3af';
  };

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2>📋 My Orders</h2>
          <button onClick={() => setShowForm(!showForm)} style={styles.addBtn}>{showForm ? '✕ Close' : '+ New Order'}</button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={styles.form}>
            <select style={styles.input} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} required>
              <option value="">Select Type *</option>
              <option value="Dental Crown">Dental Crown</option>
              <option value="Dental Bridge">Dental Bridge</option>
              <option value="Dental Veneers">Dental Veneers</option>
              <option value="Dentures">Dentures</option>
              <option value="Sports Mouthguard">Sports Mouthguard</option>
              <option value="Night Guard">Night Guard</option>
              <option value="Implant Crown">Implant Crown</option>
              <option value="Orthodontic Retainer">Orthodontic Retainer</option>
              <option value="Other">Other</option>
            </select>
            <input style={styles.input} placeholder="Description *" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            <input style={styles.input} placeholder="Size" value={form.size} onChange={e => setForm({ ...form, size: e.target.value })} />
            <input style={styles.input} type="number" placeholder="Quantity" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} min="1" />
            <select style={styles.input} value={form.material} onChange={e => setForm({ ...form, material: e.target.value })}>
              <option value="">Select Material</option>
              <option value="Zirconia">Zirconia</option>
              <option value="Porcelain">Porcelain</option>
              <option value="Metal">Metal</option>
              <option value="Ceramic">Ceramic</option>
              <option value="Acrylic">Acrylic</option>
              <option value="Silicone">Silicone</option>
              <option value="Composite">Composite</option>
            </select>
            <input style={styles.input} type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
            <input style={styles.input} type="number" placeholder="Estimated Price (₹)" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            <select style={styles.input} value={form.patient_id} onChange={e => setForm({ ...form, patient_id: e.target.value })}>
              <option value="">Select Patient</option>
              {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.phone})</option>)}
            </select>
            <div style={styles.fileInput}>
              <label>Dental Impression Image:</label>
              <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
            </div>
            <button type="submit" style={styles.submitBtn}>Create Order</button>
          </form>
        )}

        <div style={styles.orderList}>
          {orders.length === 0 && <p style={{ textAlign: 'center', color: '#999' }}>No orders yet</p>}
          {orders.map(order => (
            <div key={order._id} style={styles.orderCard}>
              <div style={styles.orderTop}>
                <strong>{order.type}</strong>
                <span style={{ ...styles.badge, background: getStatusColor(order.status) }}>{order.status}</span>
              </div>
              <p style={styles.desc}>{order.description}</p>
              <div style={styles.orderDetails}>
                <span>Qty: {order.quantity}</span>
                <span>Material: {order.material || '-'}</span>
                <span>Due: {order.due_date ? new Date(order.due_date).toLocaleDateString('en-IN') : '-'}</span>
              <span>Created: {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : '-'}</span>
                <span>Price: ₹{order.price || '-'}</span>
                {order.total_with_gst && <span>Total (GST): ₹{order.total_with_gst}</span>}
              </div>
              {order.status === 'Accepted' && (
                <div style={{ marginTop: '8px' }}>
                  <span style={{ ...styles.prodBadge, background: getProductionColor(order.production_status) }}>
                    🏭 {order.production_status}
                  </span>
                </div>
              )}
              {order.image && <img src={`${API}/uploads/${order.image}`} alt="impression" style={styles.img} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '900px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  addBtn: { padding: '10px 20px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '20px' },
  input: { padding: '10px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' },
  fileInput: { gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px' },
  submitBtn: { gridColumn: 'span 2', padding: '10px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  orderList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  orderCard: { background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  orderTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '12px' },
  prodBadge: { color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '11px' },
  desc: { color: '#666', fontSize: '14px', margin: '6px 0' },
  orderDetails: { display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#555' },
  img: { marginTop: '10px', maxWidth: '150px', borderRadius: '6px', border: '1px solid #eee' }
};
