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

const CollapsibleEvaluationTable = ({ metrics, getModelDisplayName, onEvaluate, messageId }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  if (!metrics || Object.keys(metrics).length === 0) return null;

  // Check if we have real evaluation data (accuracy or score)
  const firstModel = Object.keys(metrics)[0];
  const hasEvaluation = metrics[firstModel]?.accuracy !== undefined;

  const handleGenerateClick = async (e) => {
    e.preventDefault();
    if (isEvaluating) return;
    
    setIsEvaluating(true);
    try {
      await onEvaluate(messageId);
      setIsExpanded(true);
    } catch (err) {
      console.error("Evaluation failed", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="evaluation-table-section" style={{ marginTop: '32px' }}>
      {!hasEvaluation ? (
        <button
          onClick={handleGenerateClick}
          disabled={isEvaluating}
          style={{
            background: 'var(--accent-color)',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 20px',
            color: 'white',
            cursor: isEvaluating ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            outline: 'none',
            opacity: isEvaluating ? 0.7 : 1,
            transition: 'all 0.2s ease',
          }}
        >
          <span style={{ fontSize: '16px' }}>✨</span> 
          {isEvaluating ? 'Evaluating Responses...' : 'Generate Evaluation'}
        </button>
      ) : (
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
      )}

      {hasEvaluation && isExpanded && (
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

const ChatArea = ({ messages, isTyping, onHintClick, selectedModels, user, language, onEvaluate }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const getModelDisplayName = (modelKey) => {
    if (!modelKey) return 'AI Assistant';
    
    switch (modelKey.toLowerCase()) {
      case 'gemini': return 'Gemini AI';
      case 'groq': return 'Groq AI';
      case 'cohere': return 'Cohere AI';
      case 'openrouter-free': return 'OpenRouter (Auto)';
      case 'openrouter-gpt3.5': return 'GPT-3.5 Turbo';
      case 'openrouter-nemotron': return 'Nemotron 30b';
      case 'openrouter-trinity': return 'Trinity Mini';
      case 'openrouter-claude3': return 'Claude 3 Pro';
      default: 
        // Auto-format for other openrouter models
        if (modelKey.startsWith('openrouter-')) {
          return modelKey.replace('openrouter-', '').toUpperCase();
        }
        return 'AI Assistant';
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
              Please select models that you want to compare. Default selection is OpenRouter model.
            </p>
          )}
        </div>
      </div>
    );
  }



  return (
    <div className="chat-area">
      {messages.map((msg, index) => (
        <div
          key={index}
          className={`message-wrapper ${msg.role}`}
          style={{
            display: "flex",
            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: msg.role === "user" ? "row-reverse" : "row",
              alignItems: "flex-start",
              gap: "10px",
              maxWidth: msg.role === "user" ? "45%" : "75%", // ✅ SAME WIDTH FOR ALL
              width: "100%",
            }}
          >
            {/* Avatar */}
            <div className={`avatar ${msg.role}`} style={{ background: "transparent" }}>
              {msg.role === "user" ? (
                <User size={18} color="var(--text-secondary)" />
              ) : msg.role === "ai-group" ? (
                <Sparkles size={18} color="var(--accent-color)" />
              ) : msg.model === "gemini" ? (
                <img src="/assets/gemini-logo.png" alt="Gemini" style={{ width: 30, height: 30 }} />
              ) : msg.model === "groq" ? (
                <img src="/assets/groq-logo.png" alt="Groq" style={{ width: 30, height: 30 }} />
              ) : msg.model === "cohere" ? (
                <img src="/assets/cohere-logo.png" alt="Cohere" style={{ width: 30, height: 30 }} />
              ) : msg.model && msg.model.startsWith("openrouter") ? (
                <img src="/assets/openrouter-logo.png" alt="OpenRouter" style={{ width: 30, height: 30 }} />
              ) : (
                <Bot size={18} color="var(--text-secondary)" />
              )}
            </div>

            {/* Message Body */}
            <div
              className="message-body"
              style={{
                width: "fit-content",
                padding: "12px 16px",
                borderRadius: "12px",
                background: msg.role === "user" ? "var(--message-user)" : "var(--bg-secondary)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-color)",
              }}
            >
              {msg.role === "user" ? (
                <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
              ) : msg.role === "ai-group" ? (
                <>
                  <div
                    className="ai-responses-grid"
                    style={{
                      display: "flex",
                      flexDirection: "column", // ✅ IMPORTANT: no horizontal stretch
                      gap: "12px",
                    }}
                  >
                    {Object.entries(msg.responses || {}).map(([modelKey, content]) => (
                      <div
                        key={modelKey}
                        className="ai-response-column"
                        style={{
                          background: "var(--bg-tertiary)",
                          padding: "12px",
                          borderRadius: "10px",
                          border: "1px solid var(--border-color)",
                        }}
                      >
                        <div
                          className="model-header"
                          style={{
                            fontWeight: 600,
                            marginBottom: "6px",
                            fontSize: "13px",
                            color: "var(--text-secondary)",
                          }}
                        >
                          {getModelDisplayName(modelKey)}
                        </div>

                        <div style={{ fontSize: "14px", lineHeight: "1.5" }}>
                          <CollapsibleMessage content={content} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <CollapsibleEvaluationTable
                    metrics={msg.metrics}
                    getModelDisplayName={getModelDisplayName}
                    onEvaluate={onEvaluate}
                    messageId={msg._id || msg.id}
                  />
                </>
              ) : (
                <CollapsibleMessage content={msg.content} />
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Typing */}
      {isTyping && (
        <div
          className="message-wrapper ai"
          style={{ display: "flex", justifyContent: "flex-start" }}
        >
          <div
            style={{
              display: "flex",
              gap: "10px",
              maxWidth: "70%",
              width: "100%",
            }}
          >
            <div className="avatar ai">
              <Sparkles size={18} color="var(--text-secondary)" />
            </div>

            <div
              className="message-body"
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "12px",
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-color)",
              }}
            >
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
