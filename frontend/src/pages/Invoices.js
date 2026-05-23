import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API = 'http://localhost:3001';

export default function Invoices() {
  const { user, token } = useAuth();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchInvoices = async () => {
    setError('');
    try {
      const res = await axios.get(`${API}/api/invoices?startDate=${startDate}&endDate=${endDate}`, { headers });
      setOrders(res.data);
    } catch (err) {
      setOrders([]);
      setError(err.response?.data?.message || 'Error fetching invoices');
    }
  };

  const downloadPDF = async () => {
    const total = orders.reduce((sum, o) => sum + parseFloat(o.price || 0), 0);
    try {
      const res = await axios.post(`${API}/api/generate-pdf`, { orders, total, dentist: user }, {
        headers, responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'invoice.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Error generating PDF');
    }
  };

  const total = orders.reduce((sum, o) => sum + parseFloat(o.price || 0), 0);
  const gst = (total * 0.18).toFixed(2);
  const grandTotal = (total * 1.18).toFixed(2);

  return (
    <div>
      <Navbar />
      <div style={styles.container}>
        <h2>🧾 Invoices</h2>

        <div style={styles.filters}>
          <input type="date" style={styles.input} value={startDate} onChange={e => setStartDate(e.target.value)} />
          <input type="date" style={styles.input} value={endDate} onChange={e => setEndDate(e.target.value)} />
          <button onClick={fetchInvoices} style={styles.searchBtn}>Search</button>
        </div>

        {error && <p style={{ color: '#999', textAlign: 'center' }}>{error}</p>}

        {orders.length > 0 && (
          <>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Price (₹)</th>
                  <th style={styles.th}>GST</th>
                  <th style={styles.th}>Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id} style={styles.tr}>
                    <td style={styles.td}>{o.type}</td>
                    <td style={styles.td}>{o.description}</td>
                    <td style={styles.td}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td style={styles.td}>{o.price}</td>
                    <td style={styles.td}>{o.gst_percent}%</td>
                    <td style={styles.td}>{o.total_with_gst}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={styles.summary}>
              <p>Subtotal: <strong>₹{total.toFixed(2)}</strong></p>
              <p>GST (18%): <strong>₹{gst}</strong></p>
              <p style={{ fontSize: '18px' }}>Grand Total: <strong>₹{grandTotal}</strong></p>
              <button onClick={downloadPDF} style={styles.pdfBtn}>📄 Download PDF Invoice</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '900px', margin: '0 auto' },
  filters: { display: 'flex', gap: '10px', marginBottom: '20px', alignItems: 'center' },
  input: { padding: '10px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px' },
  searchBtn: { padding: '10px 20px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden' },
  tableHead: { background: '#f8fafc' },
  th: { padding: '12px', textAlign: 'left', fontSize: '13px', color: '#666', borderBottom: '1px solid #eee' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '12px', fontSize: '14px' },
  summary: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginTop: '16px', textAlign: 'right' },
  pdfBtn: { padding: '12px 24px', background: '#059669', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', marginTop: '12px', fontSize: '15px' }
};
