import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../components/Navbar';

const API = 'http://localhost:3001';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function DentistDashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user && token) {
      axios.get(`${API}/api/dashboard/dentist/${user.id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setStats(res.data))
        .catch(console.error);
    }
  }, [user, token]);

  const chartData = stats?.monthlyOrders?.map(m => ({ name: MONTHS[m.month - 1], orders: m.count })) || [];

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        <h2>Welcome, Dr. {user?.name} 👋</h2>
        <p style={styles.clinic}>{user?.clinic_name}</p>

        <div style={styles.grid}>
          <StatCard label="Total Orders" value={stats?.totalOrders?.count || 0} color="#1a73e8" />
          <StatCard label="Pending" value={stats?.pendingOrders?.count || 0} color="#f59e0b" />
          <StatCard label="Accepted" value={stats?.acceptedOrders?.count || 0} color="#10b981" />
          <StatCard label="Completed" value={stats?.completedOrders?.count || 0} color="#6366f1" />
          <StatCard label="Patients" value={stats?.totalPatients?.count || 0} color="#ec4899" />
          <StatCard label="Total Spent" value={`₹${stats?.totalSpent?.total || 0}`} color="#059669" />
        </div>

        {chartData.length > 0 && (
          <div style={styles.chartBox}>
            <h3>Monthly Orders ({new Date().getFullYear()})</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#1a73e8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div style={styles.navLinks}>
          <Link to="/dentist/patients" style={styles.navBtn}>👥 Patients</Link>
          <Link to="/dentist/orders" style={styles.navBtn}>📋 Orders</Link>
          <Link to="/dentist/invoices" style={styles.navBtn}>🧾 Invoices</Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ ...styles.stat, borderLeft: `4px solid ${color}` }}>
      <p style={styles.statLabel}>{label}</p>
      <p style={styles.statValue}>{value}</p>
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '1000px', margin: '0 auto' },
  clinic: { color: '#666', marginTop: '-8px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', margin: '24px 0' },
  stat: { background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  statLabel: { margin: 0, fontSize: '13px', color: '#666' },
  statValue: { margin: '4px 0 0', fontSize: '22px', fontWeight: 'bold' },
  chartBox: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px' },
  navLinks: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  navBtn: { padding: '12px 24px', background: '#1a73e8', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }
};
