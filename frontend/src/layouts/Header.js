import React, { useState, useEffect } from 'react';
import {
  MoreHorizontal,
  User as UserIcon,
  Pin,
  Trash2,
  X as CloseIcon,
  LogOut,
  Crown,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
} from "lucide-react";
import { t } from '../utils/translations';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

// Format a date string nicely
const fmtDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch { return '—'; }
};

const Header = ({
  language,
  conversations,
  activeConversationId,
  createNewChat,
  handlePinChat,
  handleDropdownDelete,
  handleLogout,
  setIsSettingsModalOpen,
  isChatMenuOpen,
  setIsChatMenuOpen,
  isMenuOpen,
  setIsMenuOpen,
}) => {
  const { theme, setTheme } = useTheme();
  const { user, isSubscribed, refreshSubscription } = useAuth();
  const [subDetails, setSubDetails] = useState(null);
  const [canceling, setCanceling] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);

  // Fetch subscription details when menu opens
  useEffect(() => {
    if (isMenuOpen) {
      api.get('/subscription/details')
        .then(res => {
          setSubDetails(res.data);
          // If the server says it's canceled but we think we are subscribed, sync it!
          if (res.data.subscriptionStatus === 'canceled' && isSubscribed) {
            refreshSubscription();
          }
        })
        .catch(() => setSubDetails(null));
    }
  }, [isMenuOpen, isSubscribed, refreshSubscription]);

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? You will keep access until the end of the billing period.')) return;
    setCanceling(true);
    try {
      await api.post('/subscription/cancel');
      // Refresh subDetails to show Resume button
      const res = await api.get('/subscription/details');
      setSubDetails(res.data);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to cancel subscription.');
    } finally {
      setCanceling(false);
    }
  };

  const handleResumeSubscription = async () => {
    setResuming(true);
    try {
      await api.post('/subscription/resume');
      const res = await api.get('/subscription/details');
      setSubDetails(res.data);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to resume subscription.');
    } finally {
      setResuming(false);
    }
  };

  const handleSubscribeClick = async () => {
    setSubscribing(true);
    try {
      const res = await api.post('/subscription/create-checkout-session');
      if (res.data?.url) window.location.href = res.data.url;
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to start subscription.');
    } finally {
      setSubscribing(false);
    }
  };

  const handleBillingPortal = async () => {
    setOpeningPortal(true);
    try {
      const res = await api.post('/subscription/billing-portal');
      if (res.data?.url) window.open(res.data.url, '_blank');
    } catch (err) {
      alert(err?.response?.data?.message || 'Could not open billing portal.');
    } finally {
      setOpeningPortal(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(t("Are you sure you want to delete your account? This will immediately cancel your subscription and you will lose all access to your chats. This action cannot be undone.", language));
    if (!confirmed) return;

    try {
      await api.delete('/auth/delete-account');
      localStorage.removeItem('token');
      window.location.href = '/login';
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete account.');
    }
  };

  const isCancelPending = subDetails?.cancelAtPeriodEnd === true;
  const isSubscribedEffective = isSubscribed && subDetails?.subscriptionStatus !== 'canceled';
  const planLabel = subDetails?.planName === 'monthly' ? 'Monthly Pro' : (isSubscribedEffective ? 'Pro' : 'No Active Plan');
  const isPastDue = subDetails?.subscriptionStatus === 'past_due' || subDetails?.subscriptionStatus === 'unpaid';
  const statusColor = isCancelPending ? '#ff9800' : (isSubscribed && !isPastDue ? '#4caf50' : '#f44336');
  const statusText = isCancelPending ? 'Cancels Soon'
    : isPastDue ? 'Payment Failed'
      : isSubscribed && subDetails?.subscriptionStatus !== 'canceled' ? (subDetails?.subscriptionStatus === 'trialing' ? 'One Day Trial' : 'Active')
        : 'Inactive';

  return (
    <header className="main-header">
      {/* <div className="header-controls">
        <button
          className="mobile-menu-btn"
          onClick={() => createNewChat()}
          title={t('New Chat', language)}
        >
          <MoreHorizontal size={20} />
        </button>
      </div> */}
      <div
        className="header-actions"
        style={{ display: "flex", alignItems: "center", gap: "16px", marginLeft: "auto" }}
      >
        {/* ── Theme Toggle ── */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="icon-btn"
          style={{
            background: "transparent",
            border: "none",
            color: "var(--text-secondary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "8px",
            borderRadius: "8px",
            transition: "background 0.2s"
          }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-tertiary)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* ── Chat actions menu ── */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setIsChatMenuOpen(!isChatMenuOpen)}
            className="icon-btn"
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
            }}
          >
            <MoreHorizontal size={20} />
          </button>
          {isChatMenuOpen && (
            <React.Fragment>
              <div
                onClick={(e) => { e.stopPropagation(); setIsChatMenuOpen(false); }}
                style={{ position: "fixed", inset: 0, zIndex: 999, cursor: "default" }}
              />
              <div
                className="nav-dropdown-menu"
                style={{ width: "220px", right: 0, padding: "8px", zIndex: 1000 }}
              >

                <button className="dropdown-item" onClick={handlePinChat}>
                  <Pin size={16} />{" "}
                  {conversations.find((c) => c.id === activeConversationId)?.isPinned
                    ? t('Unpin chat', language)
                    : t('Pin chat', language)}
                </button>
                <hr style={{ border: "none", borderBottom: "1px solid var(--border-color)", margin: "4px 0" }} />
                <button onClick={handleDropdownDelete} className="dropdown-item danger">
                  <Trash2 size={16} /> {t('Delete Chat', language)}
                </button>
              </div>
            </React.Fragment>
          )}
        </div>

        {/* ── Profile button ── */}
        <div style={{ position: "relative" }}>
          <div
            className="profile-photo"
            onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }}
            style={{
              width: "32px", height: "32px", borderRadius: "50%",
              background: "linear-gradient(135deg, #bb86fc, #9c4dcc)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 600, fontSize: "14px",
              cursor: "pointer", marginLeft: "8px", zIndex: 10,
            }}
          >
            {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon size={18} />}
          </div>

          {isMenuOpen && (
            <React.Fragment>
              {/* Backdrop */}
              <div
                onClick={(e) => { e.stopPropagation(); setIsMenuOpen(false); }}
                style={{ position: "fixed", inset: 0, zIndex: 999, cursor: "default" }}
              />

              {/* Profile card */}
              <div
                className="google-profile-menu"
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: "absolute", top: "100%", right: 0, marginTop: "12px",
                  width: "320px",
                  backgroundColor: "var(--bg-secondary)",
                  borderRadius: "20px",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.45)",
                  zIndex: 1000, overflow: "hidden",
                  display: "flex", flexDirection: "column",
                  border: "1px solid var(--border-color)",
                }}
              >
                {/* Close */}
                <div
                  style={{ position: "absolute", top: "14px", right: "14px", cursor: "pointer", color: "var(--text-secondary)", zIndex: 2 }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <CloseIcon size={18} />
                </div>

                {/* ── Avatar + name + email ── */}
                <div style={{ textAlign: "center", padding: "28px 24px 20px" }}>
                  {/* Avatar */}
                  <div style={{
                    width: "64px", height: "64px", borderRadius: "50%",
                    background: "linear-gradient(135deg, #D81B60, #bb86fc)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "28px", color: "#fff", margin: "0 auto 12px",
                    boxShadow: "0 4px 12px rgba(187,134,252,0.35)",
                  }}>
                    {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div style={{ fontSize: "17px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "4px" }}>
                    {user?.name || "User"}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    {user?.email || "—"}
                  </div>
                </div>

                {/* ── Subscription info card ── */}
                <div style={{
                  margin: "0 16px 16px",
                  borderRadius: "14px",
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border-color)",
                  overflow: "hidden",
                }}>
                  {/* Plan header */}
                  <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "12px 16px",
                    background: isSubscribed
                      ? "linear-gradient(135deg, rgba(124,58,237,0.18), rgba(187,134,252,0.10))"
                      : "rgba(244,67,54,0.08)",
                    borderBottom: "1px solid var(--border-color)",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Crown size={16} color={isSubscribed ? "#bb86fc" : "#777"} />
                      <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)" }}>
                        {planLabel}
                      </span>
                    </div>
                    {/* Status badge */}
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "4px",
                      fontSize: "11px", fontWeight: 700,
                      color: statusColor,
                      background: `${statusColor}18`,
                      border: `1px solid ${statusColor}44`,
                      borderRadius: "20px", padding: "2px 10px",
                    }}>
                      {isSubscribed
                        ? <CheckCircle2 size={11} />
                        : <AlertCircle size={11} />
                      }
                      {statusText}
                    </span>
                  </div>

                  {/* Dates */}
                  <div style={{ padding: "12px 16px", display: "flex", gap: "12px", }} >
                    {/* Start Date */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                        Start Date
                      </div>
                      <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-primary)" }}>
                        {fmtDate(subDetails?.startDateOfPlan)}
                      </div>
                    </div>

                    {/* Next Renewal */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                        Next Renewal
                      </div>
                      <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-primary)" }}>
                        {fmtDate(subDetails?.endDateOfPlan)}
                      </div>
                    </div>
                  </div>

                  {/* ── Manage Billing button (Stripe Portal) ── */}
                  {user?.customerId && (
                    <div style={{ padding: "0 16px 12px" }}>
                      <button
                        onClick={handleBillingPortal}
                        disabled={openingPortal}
                        style={{
                          width: "100%",
                          padding: "9px",
                          borderRadius: "10px",
                          border: "1px solid var(--border-color)",
                          background: "var(--bg-primary)",
                          color: "var(--text-primary)",
                          fontSize: "13px",
                          fontWeight: 500,
                          cursor: openingPortal ? "not-allowed" : "pointer",
                          opacity: openingPortal ? 0.6 : 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px",
                          transition: "background 0.2s",
                        }}
                        onMouseEnter={e => !openingPortal && (e.currentTarget.style.background = 'var(--bg-tertiary)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-primary)')}
                      >
                        📋 {openingPortal ? 'Opening…' : 'Manage Billing & Invoices →'}
                      </button>
                    </div>
                  )}

                  {/* ── Subscribe / Cancel / Resume button ── */}
                  <div style={{ padding: "12px 16px 16px" }}>
                    {isCancelPending ? (
                      /* Subscription is set to cancel — offer Resume */
                      <>
                        <p style={{ fontSize: "11px", color: "#ff9800", marginBottom: "8px", textAlign: "center" }}>
                          ⚠ Cancels at end of billing period
                        </p>
                        <button
                          onClick={handleResumeSubscription}
                          disabled={resuming}
                          style={{
                            width: "100%",
                            padding: "9px",
                            borderRadius: "10px",
                            border: "1px solid #ff980066",
                            background: "rgba(255,152,0,0.10)",
                            color: "#ff9800",
                            fontSize: "13px",
                            fontWeight: 600,
                            cursor: resuming ? "not-allowed" : "pointer",
                            opacity: resuming ? 0.6 : 1,
                            transition: "background 0.2s",
                          }}
                          onMouseEnter={e => !resuming && (e.currentTarget.style.background = 'rgba(255,152,0,0.22)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,152,0,0.10)')}
                        >
                          {resuming ? 'Resuming…' : '↩ Resume Subscription'}
                        </button>
                      </>
                    ) : isPastDue ? (
                      /* Payment failed — offer Complete Payment */
                      <>
                        <p style={{ fontSize: "11px", color: "#f44336", marginBottom: "8px", textAlign: "center" }}>
                          ⚠ Payment failed. Access restricted.
                        </p>
                        <button
                          onClick={() => subDetails?.paymentUrl && window.open(subDetails.paymentUrl, '_blank')}
                          style={{
                            width: "100%",
                            padding: "9px",
                            borderRadius: "10px",
                            border: "none",
                            background: "linear-gradient(135deg, #f44336, #d32f2f)",
                            color: "#fff",
                            fontSize: "13px",
                            fontWeight: 600,
                            cursor: "pointer",
                            boxShadow: "0 2px 8px rgba(244,67,54,0.3)",
                            transition: "opacity 0.2s",
                          }}
                        >
                          💳 Complete Payment →
                        </button>
                      </>
                    ) : isSubscribedEffective ? (
                      /* Active subscription — offer Cancel */
                      <button
                        onClick={handleCancelSubscription}
                        disabled={canceling}
                        style={{
                          width: "100%",
                          padding: "9px",
                          borderRadius: "10px",
                          border: "1px solid #f4433666",
                          background: "rgba(244,67,54,0.08)",
                          color: "#f44336",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: canceling ? "not-allowed" : "pointer",
                          opacity: canceling ? 0.6 : 1,
                          transition: "background 0.2s",
                        }}
                        onMouseEnter={e => !canceling && (e.currentTarget.style.background = 'rgba(244,67,54,0.18)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(244,67,54,0.08)')}
                      >
                        {canceling ? 'Canceling…' : 'Cancel Subscription'}
                      </button>
                    ) : (
                      /* No subscription — offer Subscribe */
                      <button
                        onClick={handleSubscribeClick}
                        disabled={subscribing}
                        style={{
                          width: "100%",
                          padding: "9px",
                          borderRadius: "10px",
                          border: "none",
                          background: subscribing
                            ? "rgba(187,134,252,0.3)"
                            : "linear-gradient(135deg, #7c3aed, #bb86fc)",
                          color: "#fff",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: subscribing ? "not-allowed" : "pointer",
                          boxShadow: "0 2px 8px rgba(124,58,237,0.3)",
                          transition: "opacity 0.2s",
                        }}
                      >
                        {subscribing ? 'Redirecting…' : '⚡ Subscribe Now'}
                      </button>
                    )}
                  </div>
                </div>

                {/* ── Sign out ── */}
                <div
                  onClick={handleLogout}
                  style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "14px 20px",
                    borderTop: "1px solid var(--border-color)",
                    cursor: "pointer", color: "var(--text-primary)",
                    fontSize: "14px", fontWeight: 500,
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#dc2626"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <LogOut size={16} />
                  {t('Log Out', language)}
                </div>

                <div
                  onClick={isPastDue ? null : handleDeleteAccount}
                  style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "14px 20px",
                    borderTop: "1px solid var(--border-color)",
                    cursor: isPastDue ? "not-allowed" : "pointer", 
                    color: "#f44336",
                    fontSize: "14px", fontWeight: 500,
                    transition: "background 0.15s",
                    opacity: isPastDue ? 0.5 : 1,
                  }}
                  onMouseEnter={e => !isPastDue && (e.currentTarget.style.background = "rgba(244,67,54,0.1)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  title={isPastDue ? "Cannot delete account with past due payment" : ""}
                >
                  <Trash2 size={16} />
                  {t('Delete Account', language)}
                </div>
              </div>
            </React.Fragment>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
