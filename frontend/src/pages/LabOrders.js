import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = 'http://localhost:3001';

export default function LabOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [prices, setPrices] = useState({});
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = () => {
    axios.get(`${API}/api/orders/status/pending`, { headers }).then(res => setOrders(res.data)).catch(console.error);
  };

  const handleAction = async (orderId, status) => {
    const price = prices[orderId] || null;
    if (status === 'Accepted' && !price) {
      alert('Please enter a price before accepting');
      return;
    }
    try {
      await axios.put(`${API}/api/orders/${orderId}/status`, { status, price }, { headers });
      fetchOrders();
    } catch (err) {
      alert('Error updating order');
    }
  };

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        <h2>📋 Pending Orders</h2>
        {orders.length === 0 && <p style={styles.empty}>No pending orders</p>}
        {orders.map(order => (
          <div key={order._id} style={styles.card}>
            <div style={styles.top}>
              <strong>{order.type}</strong>
              <span style={styles.date}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
            </div>
            <p style={styles.desc}>{order.description}</p>
            <div style={styles.details}>
              <span>Qty: {order.quantity}</span>
              <span>Size: {order.size || '-'}</span>
              <span>Material: {order.material || '-'}</span>
              <span>Due: {order.due_date ? new Date(order.due_date).toLocaleDateString('en-IN') : '-'}</span>
              {order.price && <span>Suggested: ₹{order.price}</span>}
            </div>
            {order.image && <img src={`${API}/uploads/${order.image}`} alt="impression" style={styles.img} />}
            <div style={styles.actions}>
              <input
                style={styles.priceInput}
                type="number"
                placeholder="Set Price (₹)"
                value={prices[order._id] || ''}
                onChange={e => setPrices({ ...prices, [order._id]: e.target.value })}
              />
              <button onClick={() => handleAction(order._id, 'Accepted')} style={styles.acceptBtn}>✓ Accept</button>
              <button onClick={() => handleAction(order._id, 'Rejected')} style={styles.rejectBtn}>✕ Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '800px', margin: '0 auto' },
  empty: { textAlign: 'center', color: '#999', padding: '40px' },
  card: { background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '12px' },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: '12px', color: '#999' },
  desc: { color: '#666', fontSize: '14px', margin: '6px 0' },
  details: { display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#555', marginBottom: '12px' },
  img: { maxWidth: '120px', borderRadius: '6px', border: '1px solid #eee', marginBottom: '10px' },
  actions: { display: 'flex', gap: '8px', alignItems: 'center' },
  priceInput: { padding: '8px', border: '1px solid #ddd', borderRadius: '6px', width: '140px', fontSize: '14px' },
  acceptBtn: { padding: '8px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  rejectBtn: { padding: '8px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }
};
