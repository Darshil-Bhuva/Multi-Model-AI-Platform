import React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { useAuth } from './context/AuthContext';
import './index.css';

function App() {
  const { token, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return <div className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={
        token ? <Navigate to="/" /> : <Login onSwitchToSignup={() => navigate('/signup')} />
      } />
      <Route path="/signup" element={
        token ? <Navigate to="/" /> : <Signup onSwitchToLogin={() => navigate('/login')} />
      } />
      <Route path="/" element={
        token ? <MainLayout /> : <Navigate to="/login" />
      } />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
