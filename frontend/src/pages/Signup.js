import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast, Toaster } from 'react-hot-toast';

const Signup = ({ onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { handleAuthSuccess } = useAuth();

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
