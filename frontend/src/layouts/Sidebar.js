import React, { useState, useMemo } from 'react';
import { Plus, MessageSquare, Search, Trash2, Edit2, Check, X, LogOut, Settings, HelpCircle, ChevronDown, ChevronRight, Box, Pin } from 'lucide-react';
import { t } from '../utils/translations';

const Sidebar = ({ conversations, activeId, onSelect, onNewChat, isOpen, onRename, onDelete, onLogout, selectedModels, onModelSelect, onOpenSettings, language }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [isOpenRouterExpanded, setIsOpenRouterExpanded] = useState(true);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    return conversations.filter(c =>
      c.title && c.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [conversations, searchQuery]);

  const startRename = (e, chat) => {
    e.stopPropagation();
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  const submitRename = (e, id) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRename(id, editTitle);
    }
    setEditingId(null);
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 4px' }}>
          <img src="/assets/platform-logo.png" className="platform-logo-img" alt="Platform Logo" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
          <span style={{ fontWeight: 600, fontSize: '15px' }}>{t('Multi-Model AI Platform', language)}</span>
        </div>

        <button className="new-chat-btn" onClick={onNewChat} aria-label="New Chat">
          <Plus size={16} />
          {t('New Chat', language)}
        </button>
      </div>

      <div className="sidebar-section" style={{ padding: '0 16px 16px' }}>
        <div
          className="sidebar-section-title"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => setIsOpenRouterExpanded(!isOpenRouterExpanded)}
        >
          {t('Model Selector', language)}
          {isOpenRouterExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </div>

        {isOpenRouterExpanded && (
          <>
            <div className={`model-sidebar-item ${selectedModels.includes('gemini') ? 'active' : ''}`} onClick={() => onModelSelect('gemini')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/gemini-logo.png" className="sidebar-model-icon" alt="Gemini" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'cover' }} /> Gemini
              </div>
              {selectedModels.includes('gemini') && <Check size={14} />}
            </div>
            <div className={`model-sidebar-item ${selectedModels.includes('groq') ? 'active' : ''}`} onClick={() => onModelSelect('groq')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/groq-logo.png" className="sidebar-model-icon" alt="Llama" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'cover' }} /> Llama 3 (Groq)
              </div>
              {selectedModels.includes('groq') && <Check size={14} />}
            </div>
            <div className={`model-sidebar-item ${selectedModels.includes('cohere') ? 'active' : ''}`} onClick={() => onModelSelect('cohere')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/cohere-logo.png" className="sidebar-model-icon" alt="Cohere" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'cover' }} /> Cohere AI
              </div>
              {selectedModels.includes('cohere') && <Check size={14} />}
            </div>
            <div className={`model-sidebar-item ${selectedModels.includes('openrouter-free') ? 'active' : ''}`} onClick={() => onModelSelect('openrouter-free')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/openrouter-logo.png" className="sidebar-model-icon" alt="OpenRouter" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'contain' }} /> {t('OpenRouter', language)}
              </div>
              {selectedModels.includes('openrouter-free') && <Check size={14} />}
            </div>
            <div className={`model-sidebar-item ${selectedModels.includes('openrouter-gpt3.5') ? 'active' : ''}`} onClick={() => onModelSelect('openrouter-gpt3.5')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/openrouter-logo.png" className="sidebar-model-icon" alt="OpenRouter" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'contain' }} /> GPT-3.5 Turbo
              </div>
              {selectedModels.includes('openrouter-gpt3.5') && <Check size={14} />}
            </div>
            <div className={`model-sidebar-item ${selectedModels.includes('openrouter-nemotron') ? 'active' : ''}`} onClick={() => onModelSelect('openrouter-nemotron')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/openrouter-logo.png" className="sidebar-model-icon" alt="OpenRouter" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'contain' }} /> Nemotron 30b
              </div>
              {selectedModels.includes('openrouter-nemotron') && <Check size={14} />}
            </div>
            <div className={`model-sidebar-item ${selectedModels.includes('openrouter-trinity') ? 'active' : ''}`} onClick={() => onModelSelect('openrouter-trinity')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/openrouter-logo.png" className="sidebar-model-icon" alt="OpenRouter" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'contain' }} /> Trinity Mini
              </div>
              {selectedModels.includes('openrouter-trinity') && <Check size={14} />}
            </div>
            <div className={`model-sidebar-item ${selectedModels.includes('openrouter-claude3') ? 'active' : ''}`} onClick={() => onModelSelect('openrouter-claude3')} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/assets/openrouter-logo.png" className="sidebar-model-icon" alt="OpenRouter" style={{ width: 14, height: 14, borderRadius: '4px', objectFit: 'contain' }} /> Claude 3 Haiku
              </div>
              {selectedModels.includes('openrouter-claude3') && <Check size={14} />}
            </div>
          </>
        )}
      </div>

      <div className="sidebar-search">
        <Search size={14} className="search-icon" style={{ top: '11px', left: '26px' }} />
        <input
          type="text"
          placeholder={t('Search chats...', language)}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="sidebar-section-title" style={{ padding: '0 16px', marginTop: '8px' }}>{t('Chat History', language)}</div>
      <div className="conversations-list" style={{ paddingTop: '8px', paddingBottom: '24px' }}>
        {filteredConversations.length === 0 ? (
          <div style={{ padding: '16px', color: 'var(--text-secondary)', fontSize: '12px', textAlign: 'center' }}>
            {searchQuery ? t('No chats found', language) : t('No previous chats', language)}
          </div>
        ) : (
          filteredConversations.map((chat) => (
            <div
              key={chat.id}
              className={`conversation-item ${activeId === chat.id ? 'active' : ''}`}
              onClick={() => onSelect(chat.id)}
            >
              {chat.isPinned ? <Pin size={14} style={{ flexShrink: 0 }} fill="var(--text-primary)" color="var(--text-primary)" /> : <MessageSquare size={14} style={{ flexShrink: 0 }} color="var(--text-secondary)" />}

              {editingId === chat.id ? (
                <div style={{ display: 'flex', alignItems: 'center', width: '100%' }} onClick={e => e.stopPropagation()}>
                  <input
                    type="text"
                    className="rename-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitRename(e, chat.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                  <div className="sidebar-actions" style={{ display: 'flex' }}>
                    <button className="sidebar-action-btn" onClick={(e) => submitRename(e, chat.id)}>
                      <Check size={14} />
                    </button>
                    <button className="sidebar-action-btn danger" onClick={() => setEditingId(null)}>
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden', flex: 1 }}>
                    <span className="conversation-title">{chat.title || t('New Chat', language)}</span>
                    {chat.updatedAt && (
                      <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                        {new Date(chat.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} · {new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  <div className="sidebar-actions">
                    <button className="sidebar-action-btn" onClick={(e) => startRename(e, chat)} title="Rename">
                      <Edit2 size={14} />
                    </button>
                    <button className="sidebar-action-btn danger" onClick={(e) => { e.stopPropagation(); onDelete(chat.id); }} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>

      <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <button className="sidebar-bottom-action" onClick={onOpenSettings} style={{ color: "var(--text-primary)", }}>
          <Settings size={16} /> {t('Settings', language)}
        </button>
        <button className="sidebar-bottom-action" onClick={onLogout} onMouseEnter={e => e.currentTarget.style.background = "#dc2626"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"} style={{ color: "var(--text-primary)", }}>
          <LogOut size={16} /> {t('Log Out', language)}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
