import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    if (socket && user) {
      socket.emit('join', user.id);

      socket.on('new_order', (data) => {
        setNotifications(prev => [{ ...data, time: new Date(), read: false }, ...prev]);
      });

      socket.on('order_status_update', (data) => {
        setNotifications(prev => [{ ...data, time: new Date(), read: false }, ...prev]);
      });

      socket.on('production_update', (data) => {
        setNotifications(prev => [{ ...data, time: new Date(), read: false }, ...prev]);
      });
    }
  }, [socket, user]);

  const clearNotifications = () => setNotifications([]);

  return (
    <SocketContext.Provider value={{ socket, notifications, clearNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};
