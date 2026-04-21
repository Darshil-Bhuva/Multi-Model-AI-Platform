import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

// ─── localStorage helpers ────────────────────────────────────────────────────
const LS_TOKEN = 'token';
const LS_IS_SUBSCRIBED = 'isSubscribed'; // 'true' | 'false'

const getStoredSubscribed = () => localStorage.getItem(LS_IS_SUBSCRIBED) === 'true';
const setStoredSubscribed = (val) => localStorage.setItem(LS_IS_SUBSCRIBED, val ? 'true' : 'false');
const clearStoredSubscribed = () => localStorage.removeItem(LS_IS_SUBSCRIBED);
// ─────────────────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem(LS_TOKEN) || null);
  const [loading, setLoading] = useState(true);

  // Read from localStorage instantly — no network needed for the gate check.
  // This is updated on every login/register/webhook success.
  const [isSubscribed, setIsSubscribed] = useState(getStoredSubscribed);

  // Derived: user has an active plan if isSubscribed is true.
  // Both monthly and trialing users MUST have isSubscribed: true to access the chat.
  const hasPlan = isSubscribed;

  // ── Boot: fetch user profile if token exists ────────────────────────────
  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(res => {
          if (res.data && res.data._id) {
            setUser(res.data);
            // Sync localStorage with the freshest value from DB
            const serverSubscribed = !!res.data.isSubscribed;
            setIsSubscribed(serverSubscribed);
            setStoredSubscribed(serverSubscribed);
          }
        })
        .catch(err => {
          console.error('Auth fetch error:', err);
          handleLogout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // ── Called after login / register ──────────────────────────────────────
  const handleAuthSuccess = (data) => {
    setUser(data);
    setToken(data.token);
    localStorage.setItem(LS_TOKEN, data.token);

    // Cache subscription status from auth response immediately
    const subscribed = !!data.isSubscribed;
    setIsSubscribed(subscribed);
    setStoredSubscribed(subscribed);
  };

  // ── Logout ─────────────────────────────────────────────────────────────
  const handleLogout = () => {
    // Preserve theme before clearing
    const theme = localStorage.getItem('theme');
    const language = localStorage.getItem('language');
    
    setUser(null);
    setToken(null);
    setIsSubscribed(false);
    
    localStorage.clear();
    
    // Restore non-sensitive UI preferences
    if (theme) localStorage.setItem('theme', theme);
    if (language) localStorage.setItem('language', language);
    
    window.location.href = '/login';
  };

  // ── Called after Stripe checkout success ───────────────────────────────
  // Re-fetches user from DB (which now has isSubscribed: true) and updates localStorage.
  const refreshSubscription = () => {
    return api.get('/auth/me')   // ← MUST return so callers can await it
      .then(res => {
        if (res.data && res.data._id) {
          setUser(res.data);
          const subscribed = !!res.data.isSubscribed;
          setIsSubscribed(subscribed);
          setStoredSubscribed(subscribed);
          return subscribed; // ← return value so caller knows the result
        }
        return false;
      })
      .catch(() => false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        hasPlan,
        isSubscribed,
        handleAuthSuccess,
        handleLogout,
        refreshSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
