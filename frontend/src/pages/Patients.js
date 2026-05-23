import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = 'http://localhost:3001';

export default function Patients() {
  const { token } = useAuth();
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ name: '', age: '', email: '', phone: '', gender: '' });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { fetchPatients(); }, []);

  const fetchPatients = () => {
    axios.get(`${API}/api/patients`, { headers }).then(res => setPatients(res.data)).catch(console.error);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${API}/api/patients/${editId}`, form, { headers });
      } else {
        await axios.post(`${API}/api/patients`, form, { headers });
      }
      setForm({ name: '', age: '', email: '', phone: '', gender: '' });
      setEditId(null);
      setShowForm(false);
      fetchPatients();
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, age: p.age, email: p.email || '', phone: p.phone, gender: p.gender || '' });
    setEditId(p._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this patient?')) {
      await axios.delete(`${API}/api/patients/${id}`, { headers });
      fetchPatients();
    }
  };

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <h2>👥 Patients</h2>
          <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: '', age: '', email: '', phone: '', gender: '' }); }} style={styles.addBtn}>
            {showForm ? '✕ Close' : '+ Add Patient'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={styles.form}>
            <input style={styles.input} placeholder="Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <input style={styles.input} type="number" placeholder="Age *" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} required />
            <input style={styles.input} placeholder="Phone *" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
            <input style={styles.input} type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <select style={styles.input} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <button type="submit" style={styles.submitBtn}>{editId ? 'Update' : 'Add'} Patient</button>
          </form>
        )}

        <div style={styles.table}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={styles.tableHead}>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Age</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Gender</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p._id} style={styles.tr}>
                  <td style={styles.td}>{p.name}</td>
                  <td style={styles.td}>{p.age}</td>
                  <td style={styles.td}>{p.phone}</td>
                  <td style={styles.td}>{p.email || '-'}</td>
                  <td style={styles.td}>{p.gender || '-'}</td>
                  <td style={styles.td}>
                    <button onClick={() => handleEdit(p)} style={styles.editBtn}>Edit</button>
                    <button onClick={() => handleDelete(p._id)} style={styles.deleteBtn}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {patients.length === 0 && <p style={{ textAlign: 'center', padding: '20px', color: '#999' }}>No patients yet</p>}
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
  submitBtn: { gridColumn: 'span 2', padding: '10px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  table: { background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'auto' },
  tableHead: { background: '#f8fafc' },
  th: { padding: '12px', textAlign: 'left', fontSize: '13px', color: '#666', borderBottom: '1px solid #eee' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px', fontSize: '14px' },
  editBtn: { padding: '4px 10px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '6px', fontSize: '12px' },
  deleteBtn: { padding: '4px 10px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }
};
