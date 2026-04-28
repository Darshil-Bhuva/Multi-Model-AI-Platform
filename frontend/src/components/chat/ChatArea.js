import React, { useRef, useEffect } from 'react';
import { Bot, User, Sparkles } from 'lucide-react';
import MessageInput from './MessageInput';
import CollapsibleMessage from '../common/CollapsibleMessage';
import EvaluationTable from '../../features/chat/EvaluationTable';

const ChatArea = ({ messages, isTyping, onHintClick, selectedModels, user, onEvaluate }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const getModelDisplayName = (modelKey) => {
    if (!modelKey) return 'AI Assistant';
    const key = modelKey.toLowerCase();
    switch (key) {
      case 'gemini': return 'Gemini AI';
      case 'groq': return 'Groq AI';
      case 'cohere': return 'Cohere AI';
      case 'openrouter-free': return 'OpenRouter (Auto)';
      case 'openrouter-gpt3.5': return 'GPT-3.5 Turbo';
      case 'openrouter-nemotron': return 'Nemotron 30b';
      case 'openrouter-trinity': return 'Trinity Mini';
      case 'openrouter-claude3': return 'Claude 3 Pro';
      default: 
        if (key.startsWith('openrouter-')) {
          return key.replace('openrouter-', '').toUpperCase();
        }
        return 'AI Assistant';
    }
  };

  if (messages.length === 0) {
    return (
      <div className="empty-state-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', paddingBottom: '10vh' }}>
        <h2 className="gemini-greeting" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img src="/assets/platform-logo.png" alt="Logo" style={{ width: 28, height: 28, borderRadius: '4px' }} />
          Hi {user?.name ? user.name.split(' ')[0] : 'User'}
        </h2>
        <h1 className="gemini-title" style={{ fontSize: '36px', marginBottom: '32px' }}>Where should we start?</h1>
        <div className="embedded-input-wrapper" style={{ width: '100%', maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <MessageInput onSend={onHintClick} disabled={isTyping} selectedModels={selectedModels} />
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
              maxWidth: msg.role === "user" ? "45%" : "75%",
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
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    {Object.entries(msg.responses || {}).map(([modelKey, content]) => (
                        <div
                          key={modelKey}
                          className="ai-response-column"
                          style={{
                            background: "var(--bg-tertiary)",
                            borderRadius: "10px",
                            border: "1px solid var(--border-color)",
                            padding: "12px"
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

                  <EvaluationTable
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

