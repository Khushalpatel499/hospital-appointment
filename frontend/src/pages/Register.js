import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001';

export default function Register() {
  const [role, setRole] = useState('dentist');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', clinic_name: '', lab_name: '', gstin: '', address: '', dci_registration: '' });
  const [error, setError] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = role === 'dentist' ? '/api/register/dentist' : '/api/register/lab';
      const res = await axios.post(`${API}${endpoint}`, form);
      setSecretCode(res.data.secretCode);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  if (secretCode) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{ color: '#1a73e8', textAlign: 'center' }}>✅ Registration Successful!</h2>
          <p style={{ textAlign: 'center' }}>Your secret code for password reset:</p>
          <p style={styles.codeBox}>{secretCode}</p>
          <p style={{ textAlign: 'center', color: '#e53935', fontSize: '13px' }}>⚠️ Save this code! You'll need it to reset your password.</p>
          <button onClick={() => navigate('/')} style={styles.btn}>Go to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>

        <div style={styles.roleToggle}>
          <button style={role === 'dentist' ? styles.activeRole : styles.inactiveRole} onClick={() => setRole('dentist')}>Dentist</button>
          <button style={role === 'lab' ? styles.activeRole : styles.inactiveRole} onClick={() => setRole('lab')}>Lab Technician</button>
        </div>

        <form onSubmit={handleSubmit}>
          <input style={styles.input} name="name" placeholder="Full Name *" value={form.name} onChange={handleChange} required />
          <input style={styles.input} name="email" type="email" placeholder="Email *" value={form.email} onChange={handleChange} required />
          <input style={styles.input} name="phone" placeholder="Phone (+91...) *" value={form.phone} onChange={handleChange} required />
          <input style={styles.input} name="password" type="password" placeholder="Password *" value={form.password} onChange={handleChange} required />
          {role === 'dentist' && (
            <>
              <input style={styles.input} name="clinic_name" placeholder="Clinic Name" value={form.clinic_name} onChange={handleChange} />
              <input style={styles.input} name="dci_registration" placeholder="DCI Registration No." value={form.dci_registration} onChange={handleChange} />
            </>
          )}
          {role === 'lab' && (
            <input style={styles.input} name="lab_name" placeholder="Lab Name" value={form.lab_name} onChange={handleChange} />
          )}
          <input style={styles.input} name="gstin" placeholder="GSTIN (optional)" value={form.gstin} onChange={handleChange} />
          <input style={styles.input} name="address" placeholder="Address" value={form.address} onChange={handleChange} />
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.btn}>Register</button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px' }}>
          <Link to="/" style={styles.link}>Already have an account? Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8' },
  card: { background: '#fff', padding: '32px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '420px' },
  title: { textAlign: 'center', color: '#1a73e8', marginBottom: '20px' },
  roleToggle: { display: 'flex', marginBottom: '20px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #1a73e8' },
  activeRole: { flex: 1, padding: '10px', border: 'none', background: '#1a73e8', color: '#fff', cursor: 'pointer', fontWeight: 'bold' },
  inactiveRole: { flex: 1, padding: '10px', border: 'none', background: '#fff', color: '#1a73e8', cursor: 'pointer' },
  input: { width: '100%', padding: '10px', marginBottom: '10px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold', marginTop: '8px' },
  error: { color: 'red', fontSize: '13px', marginBottom: '10px' },
  link: { color: '#1a73e8', fontSize: '13px', textDecoration: 'none' },
  codeBox: { textAlign: 'center', fontSize: '24px', fontWeight: 'bold', background: '#e8f5e9', padding: '16px', borderRadius: '8px', letterSpacing: '2px' }
};
