import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:3001';

export default function ResetPassword() {
  const [role, setRole] = useState('dentist');
  const [email, setEmail] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      const endpoint = role === 'dentist' ? '/api/reset-password' : '/api/reset-password-lab';
      const res = await axios.post(`${API}${endpoint}`, { email, secretCode, newPassword });
      setMessage(res.data.message);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Reset Password</h2>

        <div style={styles.roleToggle}>
          <button style={role === 'dentist' ? styles.activeRole : styles.inactiveRole} onClick={() => setRole('dentist')}>Dentist</button>
          <button style={role === 'lab' ? styles.activeRole : styles.inactiveRole} onClick={() => setRole('lab')}>Lab Technician</button>
        </div>

        <form onSubmit={handleSubmit}>
          <input style={styles.input} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input style={styles.input} placeholder="Secret Code" value={secretCode} onChange={e => setSecretCode(e.target.value)} required />
          <input style={styles.input} type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
          {error && <p style={{ color: 'red', fontSize: '13px' }}>{error}</p>}
          {message && <p style={{ color: 'green', fontSize: '13px' }}>{message}</p>}
          <button type="submit" style={styles.btn}>Reset Password</button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px' }}>
          <Link to="/" style={{ color: '#1a73e8', textDecoration: 'none', fontSize: '13px' }}>Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4f8' },
  card: { background: '#fff', padding: '32px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' },
  title: { textAlign: 'center', color: '#1a73e8', marginBottom: '20px' },
  roleToggle: { display: 'flex', marginBottom: '20px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #1a73e8' },
  activeRole: { flex: 1, padding: '10px', border: 'none', background: '#1a73e8', color: '#fff', cursor: 'pointer', fontWeight: 'bold' },
  inactiveRole: { flex: 1, padding: '10px', border: 'none', background: '#fff', color: '#1a73e8', cursor: 'pointer' },
  input: { width: '100%', padding: '12px', marginBottom: '12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' }
};
