import React from 'react';
import { X as CloseIcon } from 'lucide-react';
import api from '../../services/api';

const SettingsModal = ({ isOpen, onClose, onClearHistory, onExportData, theme, setTheme, isPastDue }) => {
  if (!isOpen) return null;

  const handleDeleteAccount = async () => {
    if (isPastDue) return;
    const confirmed = window.confirm("Are you sure you want to delete your account? This will immediately cancel your subscription and you will lose all access to your chats. This action cannot be undone.");
    if (!confirmed) return;

    try {
      await api.delete('/auth/delete-account');
      localStorage.removeItem('token');
      window.location.href = '/login';
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete account.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1000, position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: 'var(--bg-primary)', borderRadius: '16px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Platform Settings</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
            <CloseIcon size={20} />
          </button>
        </div>
        <div style={{ padding: '24px', minHeight: '300px', color: 'var(--text-primary)' }}>

          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '16px' }}>General</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '15px' }}>Theme Appearance</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '6px 12px', fontSize: '14px', cursor: 'pointer' }}>
                <option value="system">System Default</option>
                <option value="dark">Dark Mode</option>
                <option value="light">Light Mode</option>
              </select>
            </div>

          </div>

          <div>
            <h3 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Data Controls</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '4px' }}>Clear all chats</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Permanently remove all conversation history.</div>
              </div>
              <button
                onClick={onClearHistory}
                style={{ background: '#cf6679', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 16px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                Clear History
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <div style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '4px' }}>Export data</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Download your conversations in JSON format.</div>
              </div>
              <button
                onClick={onExportData}
                style={{ background: 'var(--text-primary)', color: 'var(--bg-primary)', border: 'none', borderRadius: '6px', padding: '8px 16px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                Export
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', marginTop: '12px', borderTop: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '15px', color: '#cf6679', marginBottom: '4px' }}>Delete Account</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Permanently delete your account and all data.</div>
              </div>
              <button
                onClick={handleDeleteAccount}
                disabled={isPastDue}
                style={{
                  background: 'transparent',
                  color: '#cf6679',
                  border: '1px solid #cf6679',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: isPastDue ? 'not-allowed' : 'pointer',
                  opacity: isPastDue ? 0.5 : 1
                }}
                onMouseEnter={e => { if (!isPastDue) { e.currentTarget.style.background = '#cf6679'; e.currentTarget.style.color = '#fff'; } }}
                onMouseLeave={e => { if (!isPastDue) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#cf6679'; } }}
                title={isPastDue ? "Cannot delete account with past due payment" : ""}
              >
                Delete Account
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
