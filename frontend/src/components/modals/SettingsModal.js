import React from 'react';
import { X as CloseIcon } from 'lucide-react';
import { t } from '../../utils/translations';

const SettingsModal = ({ isOpen, onClose, onClearHistory, onExportData, theme, setTheme, language, setLanguage }) => {
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1000, position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: 'var(--bg-primary)', borderRadius: '16px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{t('Platform Settings', language)}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
            <CloseIcon size={20} />
          </button>
        </div>
        <div style={{ padding: '24px', minHeight: '300px', color: 'var(--text-primary)' }}>
          
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '16px' }}>{t('General', language)}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '15px' }}>{t('Theme Appearance', language)}</span>
              <select 
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '6px 12px', fontSize: '14px', cursor: 'pointer' }}>
                <option value="system">{t('System Default', language)}</option>
                <option value="dark">{t('Dark Mode', language)}</option>
                <option value="light">{t('Light Mode', language)}</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '15px' }}>{t('Language', language)}</span>
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '6px 12px', fontSize: '14px', cursor: 'pointer' }}>
                <option value="english">English (US)</option>
                <option value="hindi">Hindi (हिंदी)</option>
              </select>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '16px' }}>{t('Data Controls', language)}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '4px' }}>{t('Clear all chats', language)}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{t('Permanently remove all conversation history.', language)}</div>
              </div>
              <button 
                onClick={onClearHistory}
                style={{ background: '#cf6679', color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 16px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                {t('Clear History', language)}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <div style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '4px' }}>{t('Export data', language)}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{t('Download your conversations in JSON format.', language)}</div>
              </div>
              <button 
                onClick={onExportData}
                style={{ background: 'var(--text-primary)', color: 'var(--bg-primary)', border: 'none', borderRadius: '6px', padding: '8px 16px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                {t('Export', language)}
              </button>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
