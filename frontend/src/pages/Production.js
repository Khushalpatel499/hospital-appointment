import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = 'http://localhost:3001';

export default function Production() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = () => {
    axios.get(`${API}/api/orders/status/accepted`, { headers }).then(res => setOrders(res.data)).catch(console.error);
  };

  const updateProduction = async (id, production_status) => {
    try {
      await axios.put(`${API}/api/orders/${id}/production`, { production_status }, { headers });
      fetchOrders();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const getColor = (status) => {
    if (status === 'Completed') return '#10b981';
    if (status === 'In Progress') return '#8b5cf6';
    return '#9ca3af';
  };

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        <h2>🏭 Production Tracking</h2>
        {orders.length === 0 && <p style={styles.empty}>No accepted orders</p>}
        {orders.map(order => (
          <div key={order._id} style={styles.card}>
            <div style={styles.top}>
              <strong>{order.type}</strong>
              <span style={{ ...styles.badge, background: getColor(order.production_status) }}>{order.production_status}</span>
            </div>
            <p style={styles.desc}>{order.description} | Qty: {order.quantity} | ₹{order.price}</p>
            <div style={styles.actions}>
              <button
                onClick={() => updateProduction(order._id, 'Pending')}
                style={{ ...styles.btn, background: order.production_status === 'Pending' ? '#9ca3af' : '#e5e7eb', color: order.production_status === 'Pending' ? '#fff' : '#333' }}
              >Pending</button>
              <button
                onClick={() => updateProduction(order._id, 'In Progress')}
                style={{ ...styles.btn, background: order.production_status === 'In Progress' ? '#8b5cf6' : '#e5e7eb', color: order.production_status === 'In Progress' ? '#fff' : '#333' }}
              >In Progress</button>
              <button
                onClick={() => updateProduction(order._id, 'Completed')}
                style={{ ...styles.btn, background: order.production_status === 'Completed' ? '#10b981' : '#e5e7eb', color: order.production_status === 'Completed' ? '#fff' : '#333' }}
              >Completed</button>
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
  badge: { color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '12px' },
  desc: { color: '#666', fontSize: '14px', margin: '8px 0' },
  actions: { display: 'flex', gap: '8px' },
  btn: { padding: '6px 14px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }
};
