import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API = 'http://localhost:3001';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('dentist');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = role === 'dentist' ? '/api/login' : '/api/login-lab';
      const res = await axios.post(`${API}${endpoint}`, { email, password });
      if (res.data.success) {
        login({ ...res.data.user, role }, res.data.token);
        navigate(role === 'dentist' ? '/dentist/dashboard' : '/lab/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🦷 DentalConnect India</h1>
        <p style={styles.subtitle}>Login to your account</p>

        <div style={styles.roleToggle}>
          <button style={role === 'dentist' ? styles.activeRole : styles.inactiveRole} onClick={() => setRole('dentist')}>Dentist</button>
          <button style={role === 'lab' ? styles.activeRole : styles.inactiveRole} onClick={() => setRole('lab')}>Lab Technician</button>
        </div>

        <form onSubmit={handleSubmit}>
          <input style={styles.input} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input style={styles.input} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.btn}>Login</button>
        </form>

        <div style={styles.links}>
          <Link to="/register" style={styles.link}>Create Account</Link>
          <Link to="/reset-password" style={styles.link}>Forgot Password?</Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8' },
  card: { background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' },
  title: { textAlign: 'center', margin: '0 0 4px', color: '#1a73e8' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: '24px' },
  roleToggle: { display: 'flex', marginBottom: '20px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #1a73e8' },
  activeRole: { flex: 1, padding: '10px', border: 'none', background: '#1a73e8', color: '#fff', cursor: 'pointer', fontWeight: 'bold' },
  inactiveRole: { flex: 1, padding: '10px', border: 'none', background: '#fff', color: '#1a73e8', cursor: 'pointer' },
  input: { width: '100%', padding: '12px', marginBottom: '12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' },
  error: { color: 'red', fontSize: '13px', marginBottom: '10px' },
  links: { display: 'flex', justifyContent: 'space-between', marginTop: '16px' },
  link: { color: '#1a73e8', fontSize: '13px', textDecoration: 'none' }
};
