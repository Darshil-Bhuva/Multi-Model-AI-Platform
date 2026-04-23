import React, { useState } from 'react';
import { Crown, Zap, CheckCircle2, X, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './SubscriptionModal.css';

const SubscriptionModal = ({ isOpen, onClose }) => {
  const { user, isSubscribed } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [subDetails, setSubDetails] = useState(null);

  React.useEffect(() => {
    if (isOpen) {
      api.get('/subscription/details')
        .then(res => setSubDetails(res.data))
        .catch(err => console.error('Error fetching sub details:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isPastDue = subDetails?.subscriptionStatus === 'past_due' || subDetails?.subscriptionStatus === 'unpaid';
  // Use the hadPreviousSub flag from the API response if available, 
  // otherwise fallback to customerId (less accurate but better than nothing)
  const isReturningSubscriber = subDetails ? subDetails.hadPreviousSub : !!user?.customerId;

  const PLANS = [
    {
      key: 'monthly',
      label: 'Monthly Pro',
      trialPrice: isReturningSubscriber ? null : '$0.99',
      trialNote: isReturningSubscriber ? null : 'for the first day',
      price: '$24.99',
      period: '/month',
      description: isReturningSubscriber 
        ? 'Get unlimited access for $24.99/month. Cancel anytime.'
        : 'Try for $0.99 today, then $24.99/month. Cancel anytime.',
      badge: 'Most Popular',
      badgeColor: '#bb86fc',
      gradient: 'linear-gradient(135deg, #7c3aed 0%, #bb86fc 100%)',
      features: [
        'Unlimited AI messages',
        'Unlimited image generations',
        'All AI models including Claude 3 Pro',
        'Priority response speed',
        'Chat history & export',
        'Group chat links',
      ],
    },
  ];

  const handleUpgrade = async (planKey) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/subscription/create-checkout-session', { plan: planKey });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        setError('Could not redirect to payment. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sub-modal-overlay" onClick={onClose}>
      <div className="sub-modal-card" onClick={(e) => e.stopPropagation()}>

        {/* Close Button */}
        <button className="sub-modal-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        {/* Header */}
        <div className="sub-modal-header">
          <div className="sub-modal-crown">
            <Crown size={32} />
          </div>
          <h2 className="sub-modal-title">
            {isPastDue ? "Payment Overdue" : "Unlock Full Access"}
          </h2>
          <p className="sub-modal-subtitle">
            {isPastDue ? (
              <span style={{ color: '#f44336' }}>
                Your last payment failed. Please complete the pending payment to restore your access.
              </span>
            ) : isReturningSubscriber ? (
              <>Renew your subscription to access all AI models for just <strong>$24.99/month</strong>.</>
            ) : (
              <>Start chatting with all AI models. Try free for 1 day at just <strong>$0.99</strong>, then <strong>$24.99/month</strong>.</>
            )}
          </p>
        </div>

        {/* Plans */}
        <div className="sub-plans-grid">
          {PLANS.map((plan) => (
            <div key={plan.key} className="sub-plan-card featured">
              {plan.badge && (
                <div
                  className="sub-plan-badge"
                  style={{ background: plan.badgeColor }}
                >
                  <Sparkles size={12} />
                  {plan.badge}
                </div>
              )}

              <div className="sub-plan-header" style={{ background: plan.gradient }}>
                {!isReturningSubscriber && (
                  <div className="sub-plan-trial-pill">
                    🔥 Start today for {plan.trialPrice} <span>{plan.trialNote}</span>
                  </div>
                )}
                <div className="sub-plan-price">
                  <span className="sub-plan-amount">{plan.price}</span>
                  <span className="sub-plan-period">{plan.period}</span>
                </div>
                <div className="sub-plan-name">{plan.label}</div>
                <p className="sub-plan-desc">{plan.description}</p>
              </div>

              <div className="sub-plan-features">
                {plan.features.map((feature) => (
                  <div key={feature} className="sub-feature-item">
                    <CheckCircle2 size={16} className="sub-feature-check" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <button
                className="sub-upgrade-btn"
                onClick={() => {
                  if (isPastDue && subDetails?.paymentUrl) {
                    window.open(subDetails.paymentUrl, '_blank');
                  } else {
                    handleUpgrade(plan.key);
                  }
                }}
                disabled={loading}
                style={{ background: isPastDue ? 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)' : plan.gradient }}
              >
                {loading ? (
                  <Loader2 size={18} className="sub-spinner" />
                ) : (
                  <>
                    <Zap size={18} />
                    {isPastDue ? 'Complete Payment' : isReturningSubscriber ? 'Renew Subscription' : 'Get Started'}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="sub-modal-error">
            {error}
          </div>
        )}

        {/* Footer */}
        <div className="sub-modal-footer">
          <button className="sub-skip-btn" onClick={onClose}>
            Maybe later
          </button>
          <p className="sub-security-note">
            🔒 Secured by Stripe · Cancel anytime
          </p>
        </div>

      </div>
    </div>
  );
};

export default SubscriptionModal;
