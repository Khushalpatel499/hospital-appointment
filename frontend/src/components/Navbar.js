import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { notifications, clearNotifications } = useSocket();
  const [showNotif, setShowNotif] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav style={styles.nav}>
      <h2 style={styles.logo}>🦷 DentalConnect</h2>
      <div style={styles.right}>
        {user && (
          <>
            <span style={styles.userName}>{user.name}</span>
            <div style={styles.notifWrapper}>
              <button style={styles.bellBtn} onClick={() => setShowNotif(!showNotif)}>
                🔔 {unreadCount > 0 && <span style={styles.badge}>{unreadCount}</span>}
              </button>
              {showNotif && (
                <div style={styles.dropdown}>
                  <div style={styles.dropHeader}>
                    <strong>Notifications</strong>
                    <button onClick={clearNotifications} style={styles.clearBtn}>Clear</button>
                  </div>
                  {notifications.length === 0 ? (
                    <p style={styles.noNotif}>No notifications</p>
                  ) : (
                    notifications.slice(0, 10).map((n, i) => (
                      <div key={i} style={styles.notifItem}>{n.message}</div>
                    ))
                  )}
                </div>
              )}
            </div>
            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: '#1a73e8', color: '#fff' },
  logo: { margin: 0, fontSize: '20px' },
  right: { display: 'flex', alignItems: 'center', gap: '16px' },
  userName: { fontSize: '14px' },
  notifWrapper: { position: 'relative' },
  bellBtn: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', position: 'relative' },
  badge: { position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: '#fff', borderRadius: '50%', fontSize: '11px', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  dropdown: { position: 'absolute', top: '35px', right: 0, background: '#fff', color: '#333', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', width: '280px', zIndex: 100, maxHeight: '300px', overflow: 'auto' },
  dropHeader: { display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderBottom: '1px solid #eee' },
  clearBtn: { background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', fontSize: '12px' },
  noNotif: { padding: '12px', textAlign: 'center', color: '#999' },
  notifItem: { padding: '10px 12px', borderBottom: '1px solid #f0f0f0', fontSize: '13px' },
  logoutBtn: { background: '#fff', color: '#1a73e8', border: 'none', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }
};
