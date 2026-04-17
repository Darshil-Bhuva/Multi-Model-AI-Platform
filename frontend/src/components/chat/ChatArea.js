import React, { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import MessageInput from './MessageInput';
import { t } from '../../utils/translations';

const CollapsibleMessage = ({ content, maxLength = 200 }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const needsCollapse = content && content.length > maxLength;

  const displayContent = needsCollapse && !isExpanded 
    ? content.substring(0, maxLength) + '...' 
    : content;

  return (
    <div className="collapsible-message">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {displayContent}
      </ReactMarkdown>
      {needsCollapse && (
        <button 
          onClick={(e) => {
             e.preventDefault();
             setIsExpanded(!isExpanded);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent-color)',
            cursor: 'pointer',
            padding: '6px 0',
            fontSize: '13px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            marginTop: '4px',
            outline: 'none'
          }}
        >
          {isExpanded ? (
            <><ChevronUp size={14} /> Show Less</>
          ) : (
            <><ChevronDown size={14} /> Show More</>
          )}
        </button>
      )}
    </div>
  );
};

const CollapsibleEvaluationTable = ({ metrics, getModelDisplayName }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!metrics || Object.keys(metrics).length === 0) return null;

  return (
    <div className="evaluation-table-section" style={{ marginTop: '32px' }}>
      <button 
        onClick={(e) => {
          e.preventDefault();
          setIsExpanded(!isExpanded);
        }}
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '10px 16px',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          fontSize: '15px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          outline: 'none',
          transition: 'all 0.2s ease',
          marginBottom: isExpanded ? '16px' : '0'
        }}
        onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
        onMouseOut={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
      >
        <span style={{ fontSize: '18px' }}>📊</span> {isExpanded ? 'Hide' : 'Show'} Evaluation Table
        {isExpanded ? <ChevronUp size={16} style={{ marginLeft: '4px' }} /> : <ChevronDown size={16} style={{ marginLeft: '4px' }} />}
      </button>

      {isExpanded && (
        <div className="evaluation-table-container" style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-color)', width: '100%', overflowX: 'auto', animation: 'fadeIn 0.3s ease' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px', color: 'var(--text-primary)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Model</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Accuracy</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Speed</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Score</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(metrics).map(([modelKey, metricsObj]) => (
                <tr key={modelKey} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '16px', fontWeight: 500 }}>{getModelDisplayName(modelKey)}</td>
                  <td style={{ padding: '16px' }}>{metricsObj.accuracy}</td>
                  <td style={{ padding: '16px' }}>{metricsObj.speed}</td>
                  <td style={{ padding: '16px', fontWeight: 600, color: 'var(--accent-color)' }}>{metricsObj.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const ChatArea = ({ messages, isTyping, onHintClick, selectedModels, user, language }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const getModelDisplayName = (modelKey) => {
    switch (modelKey) {
      case 'gemini': return 'Gemini AI';
      case 'groq': return 'Ø Groq AI';
      case 'cohere': return 'Cohere AI';
      case 'openrouter-free': return 'OpenRouter (Free)';
      case 'openrouter-gpt3.5': return 'OpenRouter (GPT-3.5)';
      case 'openrouter-nemotron': return 'OpenRouter (Nemotron)';
      case 'openrouter-trinity': return 'OpenRouter (Trinity)';
      default: return 'AI Assistant';
    }
  };

  if (messages.length === 0) {
    return (
      <div className="empty-state-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', paddingBottom: '10vh' }}>
        <h2 className="gemini-greeting" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src="/assets/platform-logo.png" alt="Logo" style={{ width: 28, height: 28, borderRadius: '4px' }} />
          {t('Hi', language)} {user?.name ? user.name.split(' ')[0] : 'User'}
        </h2>
        <h1 className="gemini-title" style={{ fontSize: '36px', marginBottom: '32px' }}>{t('Where should we start?', language)}</h1>
        <div className="embedded-input-wrapper" style={{ width: '100%', maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <MessageInput onSend={onHintClick} disabled={isTyping} language={language} selectedModels={selectedModels} />
          {selectedModels && selectedModels.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '13px', marginTop: '12px' }}>
               Please select at least one AI model from the sidebar to begin.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="chat-area">
      {messages.map((msg, index) => (
        <div key={index} className={`message-wrapper ${msg.role === 'ai-group' ? 'ai' : msg.role}`}>
          <div className="message-content" style={msg.role === 'ai-group' ? { maxWidth: '100%' } : {}}>
            <div className={`avatar ${msg.role === 'ai-group' ? 'ai' : msg.role} ${msg.model || ''}`} style={{ background: 'transparent' }}>
              {msg.role === 'user' ? <User size={18} color="#fff" /> : 
               msg.role === 'ai-group' ? <Sparkles size={18} color="var(--accent-color)" /> :
               msg.model === 'gemini' ? <img src="/assets/gemini-logo.png" alt="Gemini" style={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'cover' }} /> :
               msg.model === 'groq' ? <img src="/assets/groq-logo.png" alt="Groq" style={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'cover' }} /> :
               msg.model === 'cohere' ? <img src="/assets/cohere-logo.png" alt="Cohere" style={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'cover' }} /> :
               msg.model && msg.model.startsWith('openrouter') ? <img src="/assets/openrouter-logo.png" alt="OpenRouter" style={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'contain' }} /> :
               <div style={{ width: 30, height: 30, borderRadius: '4px', background: '#10a37f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={18} color="#fff" /></div>
              }
            </div>
            <div className="message-body" style={msg.role === 'ai-group' ? { width: '100%' } : {}}>
              {msg.role === 'user' ? (
                <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
              ) : msg.role === 'ai-group' ? (
                <>
                  <div className="ai-responses-grid" style={{ paddingBottom: '8px' }}>
                    {Object.entries(msg.responses || {}).map(([modelKey, content]) => (
                      <div key={modelKey} className="ai-response-column">
                        <div className="model-header" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                           {modelKey === 'gemini' ? <img src="/assets/gemini-logo.png" alt="Gemini" style={{ width: 24, height: 24, borderRadius: '6px', objectFit: 'cover' }} /> :
                            modelKey === 'groq' ? <img src="/assets/groq-logo.png" alt="Groq" style={{ width: 24, height: 24, borderRadius: '6px', objectFit: 'cover' }} /> :
                            modelKey === 'cohere' ? <img src="/assets/cohere-logo.png" alt="Cohere" style={{ width: 24, height: 24, borderRadius: '6px', objectFit: 'cover' }} /> :
                            modelKey && modelKey.startsWith('openrouter') ? <img src="/assets/openrouter-logo.png" alt="OpenRouter" style={{ width: 24, height: 24, borderRadius: '6px', objectFit: 'contain' }} /> :
                            <div style={{ width: 24, height: 24, borderRadius: '6px', background: '#10a37f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={14} color="#fff" /></div>
                           }
                           {getModelDisplayName(modelKey)}
                        </div>
                        <div className="model-content" style={{ fontSize: '14px', lineHeight: '1.6' }}>
                          <CollapsibleMessage content={content} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <CollapsibleEvaluationTable metrics={msg.metrics} getModelDisplayName={getModelDisplayName} />
                </>
              ) : (
                <CollapsibleMessage content={msg.content} />
              )}
            </div>
          </div>
        </div>
      ))}
      
      {isTyping && (
        <div className="message-wrapper ai">
          <div className="message-content">
            <div className="avatar ai" style={{ background: 'transparent' }}>
              {selectedModels && selectedModels.includes('gemini') ? <img src="/assets/gemini-logo.png" alt="Gemini" style={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'cover' }} /> :
               selectedModels && selectedModels.includes('groq') ? <img src="/assets/groq-logo.png" alt="Groq" style={{ width: 30, height: 30, borderRadius: '4px', objectFit: 'cover' }} /> :
               <div style={{ width: 30, height: 30, borderRadius: '4px', background: 'var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Sparkles size={18} color="#fff" /></div>
              }
            </div>
            <div className="message-body">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default ChatArea;
