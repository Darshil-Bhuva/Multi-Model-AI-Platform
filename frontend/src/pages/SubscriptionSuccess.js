import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../components/modals/SubscriptionModal.css';

/**
 * Stripe redirects here after checkout.
 * We poll /auth/me until isSubscribed = true (webhook may take a few seconds),
 * then update localStorage and navigate to dashboard.
 */
const SubscriptionSuccess = () => {
  const { refreshSubscription } = useAuth();
  const navigate = useNavigate();
  const [confirmed, setConfirmed] = useState(false);
  const pollRef = useRef(null);

  useEffect(() => {
    let attempts = 0;
    const MAX_ATTEMPTS = 10;       // poll up to 10 times
    const INTERVAL_MS  = 1500;     // every 1.5 seconds

    const poll = async () => {
      attempts++;

      // refreshSubscription fetches /auth/me and updates localStorage
      // it also returns the user if we await it — we read directly from localStorage
      await refreshSubscription();

      const subscribed = localStorage.getItem('isSubscribed') === 'true';

      if (subscribed) {
        // ✅ Confirmed — webhook has fired and DB is updated
        setConfirmed(true);
        clearInterval(pollRef.current);

        // Navigate to dashboard after showing success for 2 seconds
        setTimeout(() => navigate('/', { replace: true }), 2000);
      } else if (attempts >= MAX_ATTEMPTS) {
        // Timeout — webhook took too long, navigate anyway
        clearInterval(pollRef.current);
        navigate('/', { replace: true });
      }
    };

    // Start polling immediately, then repeat every 1.5s
    poll();
    pollRef.current = setInterval(poll, INTERVAL_MS);

    return () => clearInterval(pollRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="sub-success-page">
      <div className="sub-success-card">
        <div className="sub-success-icon">
          <CheckCircle2 size={56} />
        </div>
        <h1>You're all set! 🎉</h1>

        {confirmed ? (
          <>
            <p>Your subscription is now active. Redirecting you to the dashboard…</p>
            <div className="sub-success-loader">
              <div className="sub-success-bar" />
            </div>
          </>
        ) : (
          <>
            <p>Confirming your payment, please wait…</p>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
              <Loader2 size={28} className="sub-spinner" style={{ color: '#bb86fc' }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SubscriptionSuccess;
