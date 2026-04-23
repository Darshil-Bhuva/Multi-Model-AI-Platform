import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast, Toaster } from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const Signup = ({ onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { handleAuthSuccess } = useAuth();
  const { theme, setTheme } = useTheme();

  const requestSent = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || requestSent.current) return;

    requestSent.current = true;
    setLoading(true);

    try {
      const res = await api.post('/auth/register', { name, email, password });
      handleAuthSuccess(res.data);
      toast.success('Account created successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again later.');
      requestSent.current = false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Toaster position="top-right" toastOptions={{ duration: 3000, success: { duration: 1000 }, error: { duration: 2000 } }} />
      
      {/* Floating Theme Toggle */}
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-primary)',
          padding: '10px',
          borderRadius: '50%',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          transition: 'all 0.2s'
        }}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div className="auth-box">
        <h2>Create an Account</h2>
        <p>Join the Multi-Model AI Platform today</p>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <label>Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
            />
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>

        </form>

        <div className="auth-switch">
          Already have an account? <button type="button" onClick={onSwitchToLogin}>
            Log In
          </button>
        </div>

      </div>
    </div>
  );
};

export default Signup;
