import React, { useState, useRef, useEffect } from 'react';
import { Send, Square } from 'lucide-react';
import { t } from '../../utils/translations';

const MessageInput = ({ onSend, onStop, disabled, language }) => {
  const [prompt, setPrompt] = useState('');
  const [variables, setVariables] = useState([]);
  const [variableValues, setVariableValues] = useState({});
  const textareaRef = useRef(null);

  const extractVariables = (text) => {
    const regex = /\{\{(.*?)\}\}/g;
    const matches = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (!matches.includes(match[1].trim())) {
        matches.push(match[1].trim());
      }
    }
    return matches;
  };

  useEffect(() => {
    const vars = extractVariables(prompt);
    setVariables(vars);
    setVariableValues(prev => {
      const newValues = { ...prev };
      Object.keys(newValues).forEach(key => {
        if (!vars.includes(key)) delete newValues[key];
      });
      return newValues;
    });
  }, [prompt]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = scrollHeight + 'px';
    }
  }, [prompt]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (prompt.trim() && !disabled) {
      let finalPrompt = prompt;
      variables.forEach(v => {
        const value = variableValues[v] || `{{${v}}}`;
        finalPrompt = finalPrompt.split(`{{${v}}}`).join(value);
      });
      onSend(finalPrompt);
      setPrompt('');
      setVariableValues({});
    }
  };

  return (
    <div className="input-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {variables.length > 0 && (
        <div className="dynamic-variables-container" style={{ marginBottom: '12px', padding: '16px', background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px', fontWeight: 600 }}>
            <span style={{ color: 'var(--accent-color)', marginRight: '6px' }}>{'{ }'}</span> Dynamic Variables Detected
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {variables.map(v => (
              <div key={v} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', minWidth: '100px' }}>{v}</div>
                <input
                  type="text"
                  placeholder={`Value for ${v}...`}
                  value={variableValues[v] || ''}
                  onChange={(e) => setVariableValues(prev => ({ ...prev, [v]: e.target.value }))}
                  style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                />
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="input-box">
        <textarea
          ref={textareaRef}
          placeholder={t('Ask anything...', language)}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
        />
        {disabled ? (
          <button 
            className="stop-btn" 
            onClick={onStop} 
            style={{
              background: '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            aria-label="Stop response"
          >
            <Square size={14} fill="white" />
          </button>
        ) : (
          <button 
            className="send-btn" 
            onClick={handleSend} 
            disabled={!prompt.trim() || disabled}
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageInput;
