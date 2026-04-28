import React, { useState, useMemo } from 'react';
import { Plus, Search, LogOut, Settings } from 'lucide-react';
import ModelSelector from '../features/chat/ModelSelector';
import ConversationList from '../features/chat/ConversationList';

const Sidebar = ({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  isOpen,
  onRename,
  onDelete,
  onLogout,
  selectedModels,
  onModelSelect,
  onOpenSettings
}) => {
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
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Multi-Model AI Platform</span>
        </div>

        <button className="new-chat-btn" onClick={onNewChat} aria-label="New Chat">
          <Plus size={16} />
          New Chat
        </button>
      </div>

      <ModelSelector
        selectedModels={selectedModels}
        onModelSelect={onModelSelect}
        isOpenRouterExpanded={isOpenRouterExpanded}
        setIsOpenRouterExpanded={setIsOpenRouterExpanded}
      />

      <div className="sidebar-search">
        <Search size={14} className="search-icon" style={{ top: '11px', left: '26px' }} />
        <input
          type="text"
          placeholder="Search chats..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="sidebar-section-title" style={{ padding: '0 16px', marginTop: '8px' }}>Chat History</div>

      <ConversationList
        conversations={filteredConversations}
        activeId={activeId}
        onSelect={onSelect}
        editingId={editingId}
        editTitle={editTitle}
        setEditTitle={setEditTitle}
        setEditingId={setEditingId}
        submitRename={submitRename}
        startRename={startRename}
        onDelete={onDelete}
      />

      <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <button className="sidebar-bottom-action" onClick={onOpenSettings} style={{ color: "var(--text-primary)", }}>
          <Settings size={16} /> Settings
        </button>
        <button
          className="sidebar-bottom-action"
          onClick={onLogout}
          onMouseEnter={e => e.currentTarget.style.background = "#dc2626"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          style={{ color: "var(--text-primary)", }}
        >
          <LogOut size={16} /> Log Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

