import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import DentistDashboard from './pages/DentistDashboard';
import LabDashboard from './pages/LabDashboard';
import Patients from './pages/Patients';
import DentistOrders from './pages/DentistOrders';
import LabOrders from './pages/LabOrders';
import Production from './pages/Production';
import Invoices from './pages/Invoices';

function ProtectedRoute({ children, allowedRole }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" />;
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/dentist/dashboard" element={<ProtectedRoute allowedRole="dentist"><DentistDashboard /></ProtectedRoute>} />
      <Route path="/dentist/patients" element={<ProtectedRoute allowedRole="dentist"><Patients /></ProtectedRoute>} />
      <Route path="/dentist/orders" element={<ProtectedRoute allowedRole="dentist"><DentistOrders /></ProtectedRoute>} />
      <Route path="/dentist/invoices" element={<ProtectedRoute allowedRole="dentist"><Invoices /></ProtectedRoute>} />

      <Route path="/lab/dashboard" element={<ProtectedRoute allowedRole="lab"><LabDashboard /></ProtectedRoute>} />
      <Route path="/lab/orders" element={<ProtectedRoute allowedRole="lab"><LabOrders /></ProtectedRoute>} />
      <Route path="/lab/production" element={<ProtectedRoute allowedRole="lab"><Production /></ProtectedRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <AppRoutes />
          <ToastContainer position="top-right" autoClose={3000} />
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
