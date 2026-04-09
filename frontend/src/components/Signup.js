import React, { useState, useRef } from 'react';

const Signup = ({ onSignup, onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const requestSent = useRef(false); // ✅ FIX ADDED

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || requestSent.current) return;

    requestSent.current = true;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('http://localhost:5005/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();

      if (res.ok) {
        onSignup(data);
      } else {
        setError(data.message || 'Registration failed');
        requestSent.current = false;
      }

    } catch (err) {
      setError('An error occurred. Please try again later.');
      requestSent.current = false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Create an Account</h2>
        <p>Join the Multi-Model AI Platform today</p>
        
        {error && <div className="error-message">{error}</div>}
        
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
