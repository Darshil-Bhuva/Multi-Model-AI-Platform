import React from 'react';
import { 
  User as UserIcon, 
  X as CloseIcon, 
  LogOut, 
  Trash2, 
  Crown, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';

const ProfileMenu = ({ 
  user, 
  isMenuOpen, 
  setIsMenuOpen, 
  subDetails, 
  isSubscribed,
  planLabel,
  isCancelPending,
  isSubscribedEffective,
  isPastDue,
  actionLoading,
  handleCancelSubscription,
  handleResumeSubscription,
  handleBillingPortal,
  handleSubscribeClick,
  handleLogout,
  handleDeleteAccount
}) => {
  if (!isMenuOpen) return null;

  const statusColor = isCancelPending ? '#ff9800' : (isSubscribed && !isPastDue ? '#4caf50' : '#f44336');
  const statusText = isCancelPending ? 'Cancels Soon'
    : isPastDue ? 'Payment Failed'
      : isSubscribed && subDetails?.subscriptionStatus !== 'canceled' ? (subDetails?.subscriptionStatus === 'trialing' ? 'One Day Trial' : 'Active')
        : 'Inactive';

  return (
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

        {/* Avatar + name + email */}
        <div style={{ textAlign: "center", padding: "28px 24px 20px" }}>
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

        {/* Subscription info card */}
        <div style={{
          margin: "0 16px 16px",
          borderRadius: "14px",
          background: "var(--bg-primary)",
          border: "1px solid var(--border-color)",
          overflow: "hidden",
        }}>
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
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "4px",
              fontSize: "11px", fontWeight: 700,
              color: statusColor,
              background: `${statusColor}18`,
              border: `1px solid ${statusColor}44`,
              borderRadius: "20px", padding: "2px 10px",
            }}>
              {isSubscribed ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
              {statusText}
            </span>
          </div>

          <div style={{ padding: "12px 16px", display: "flex", gap: "12px" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Start Date</div>
              <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-primary)" }}>
                {formatDate(subDetails?.startDateOfPlan)}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Next Renewal</div>
              <div style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-primary)" }}>
                {formatDate(subDetails?.endDateOfPlan)}
              </div>
            </div>
          </div>

          {user?.customerId && (
            <div style={{ padding: "0 16px 12px" }}>
              <button
                onClick={handleBillingPortal}
                disabled={actionLoading.openingPortal}
                className="profile-action-btn"
                style={{
                  width: "100%", padding: "9px", borderRadius: "10px",
                  border: "1px solid var(--border-color)", background: "var(--bg-primary)",
                  color: "var(--text-primary)", fontSize: "13px", fontWeight: 500,
                  cursor: actionLoading.openingPortal ? "not-allowed" : "pointer",
                  opacity: actionLoading.openingPortal ? 0.6 : 1,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                }}
              >
                📋 {actionLoading.openingPortal ? 'Opening…' : 'Manage Billing & Invoices →'}
              </button>
            </div>
          )}

          <div style={{ padding: "12px 16px 16px" }}>
            {isCancelPending ? (
              <>
                <p style={{ fontSize: "11px", color: "#ff9800", marginBottom: "8px", textAlign: "center" }}>
                  ⚠ Cancels at end of billing period
                </p>
                <button
                  onClick={handleResumeSubscription}
                  disabled={actionLoading.resuming}
                  style={{
                    width: "100%", padding: "9px", borderRadius: "10px",
                    border: "1px solid #ff980066", background: "rgba(255,152,0,0.10)",
                    color: "#ff9800", fontSize: "13px", fontWeight: 600,
                    cursor: actionLoading.resuming ? "not-allowed" : "pointer",
                    opacity: actionLoading.resuming ? 0.6 : 1
                  }}
                >
                  {actionLoading.resuming ? 'Resuming…' : '↩ Resume Subscription'}
                </button>
              </>
            ) : isPastDue ? (
              <>
                <p style={{ fontSize: "11px", color: "#f44336", marginBottom: "8px", textAlign: "center" }}>
                  ⚠ Payment failed. Access restricted.
                </p>
                <button
                  onClick={() => subDetails?.paymentUrl && window.open(subDetails.paymentUrl, '_blank')}
                  style={{
                    width: "100%", padding: "9px", borderRadius: "10px",
                    border: "none", background: "linear-gradient(135deg, #f44336, #d32f2f)",
                    color: "#fff", fontSize: "13px", fontWeight: 600, cursor: "pointer"
                  }}
                >
                  💳 Complete Payment →
                </button>
              </>
            ) : isSubscribedEffective ? (
              <button
                onClick={handleCancelSubscription}
                disabled={actionLoading.canceling}
                style={{
                  width: "100%", padding: "9px", borderRadius: "10px",
                  border: "1px solid #f4433666", background: "rgba(244,67,54,0.08)",
                  color: "#f44336", fontSize: "13px", fontWeight: 600,
                  cursor: actionLoading.canceling ? "not-allowed" : "pointer"
                }}
              >
                {actionLoading.canceling ? 'Canceling…' : 'Cancel Subscription'}
              </button>
            ) : (
              <button
                onClick={handleSubscribeClick}
                style={{
                  width: "100%", padding: "9px", borderRadius: "10px",
                  border: "none", background: "linear-gradient(135deg, #7c3aed, #bb86fc)",
                  color: "#fff", fontSize: "13px", fontWeight: 600, cursor: "pointer"
                }}
              >
                ⚡ Subscribe Now
              </button>
            )}
          </div>
        </div>

        {/* Sign out */}
        <div
          onClick={handleLogout}
          className="profile-footer-item"
          style={{
            display: "flex", alignItems: "center", gap: "12px",
            padding: "14px 20px", borderTop: "1px solid var(--border-color)",
            cursor: "pointer", color: "var(--text-primary)",
            fontSize: "14px", fontWeight: 500
          }}
        >
          <LogOut size={16} />
          Log Out
        </div>

        <div
          onClick={isPastDue ? null : handleDeleteAccount}
          style={{
            display: "flex", alignItems: "center", gap: "12px",
            padding: "14px 20px", borderTop: "1px solid var(--border-color)",
            cursor: isPastDue ? "not-allowed" : "pointer", 
            color: "#f44336", fontSize: "14px", fontWeight: 500,
            opacity: isPastDue ? 0.5 : 1
          }}
          title={isPastDue ? "Cannot delete account with past due payment" : ""}
        >
          <Trash2 size={16} />
          Delete Account
        </div>
      </div>
    </React.Fragment>
  );
};

export default ProfileMenu;
