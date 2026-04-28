import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export const useSubscription = (isMenuOpen) => {
  const { isSubscribed, refreshSubscription, user } = useAuth();
  const [subDetails, setSubDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({
    canceling: false,
    resuming: false,
    openingPortal: false
  });

  const fetchDetails = useCallback(async () => {
    try {
      const res = await api.get('/subscription/details');
      setSubDetails(res.data);
      // Sync local state if canceled on server
      if (res.data.subscriptionStatus === 'canceled' && isSubscribed) {
        refreshSubscription();
      }
    } catch (err) {
      setSubDetails(null);
    }
  }, [isSubscribed, refreshSubscription]);

  useEffect(() => {
    if (isMenuOpen) {
      fetchDetails();
    }
  }, [isMenuOpen, fetchDetails]);

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? You will keep access until the end of the billing period.')) return;
    
    setActionLoading(prev => ({ ...prev, canceling: true }));
    try {
      await api.post('/subscription/cancel');
      await fetchDetails();
      toast.success('Subscription cancelled');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to cancel subscription.');
    } finally {
      setActionLoading(prev => ({ ...prev, canceling: false }));
    }
  };

  const handleResumeSubscription = async () => {
    setActionLoading(prev => ({ ...prev, resuming: true }));
    try {
      await api.post('/subscription/resume');
      await fetchDetails();
      toast.success('Subscription resumed');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to resume subscription.');
    } finally {
      setActionLoading(prev => ({ ...prev, resuming: false }));
    }
  };

  const handleBillingPortal = async () => {
    setActionLoading(prev => ({ ...prev, openingPortal: true }));
    try {
      const res = await api.post('/subscription/billing-portal');
      if (res.data?.url) window.open(res.data.url, '_blank');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not open billing portal.');
    } finally {
      setActionLoading(prev => ({ ...prev, openingPortal: false }));
    }
  };

  const isCancelPending = subDetails?.cancelAtPeriodEnd === true;
  const isSubscribedEffective = isSubscribed && subDetails?.subscriptionStatus !== 'canceled';
  const planLabel = subDetails?.planName === 'monthly' ? 'Monthly Pro' : (isSubscribedEffective ? 'Pro' : 'No Active Plan');
  const isPastDue = subDetails?.subscriptionStatus === 'past_due' || subDetails?.subscriptionStatus === 'unpaid';

  return {
    subDetails,
    actionLoading,
    handleCancelSubscription,
    handleResumeSubscription,
    handleBillingPortal,
    isCancelPending,
    isSubscribedEffective,
    planLabel,
    isPastDue
  };
};
