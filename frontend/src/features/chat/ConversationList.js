import React from 'react';
import { MessageSquare, Pin, Edit2, Trash2, Check, X } from 'lucide-react';
import { formatTime } from '../../utils/dateUtils';

const ConversationList = ({ 
  conversations, 
  activeId, 
  onSelect, 
  editingId, 
  editTitle, 
  setEditTitle, 
  setEditingId, 
  submitRename, 
  startRename, 
  onDelete 
}) => {
  if (conversations.length === 0) {
    return (
      <div style={{ padding: '16px', color: 'var(--text-secondary)', fontSize: '12px', textAlign: 'center' }}>
        No chats found
      </div>
    );
  }

  return (
    <div className="conversations-list" style={{ paddingTop: '8px', paddingBottom: '24px' }}>
      {conversations.map((chat) => (
        <div
          key={chat.id}
          className={`conversation-item ${activeId === chat.id ? 'active' : ''}`}
          onClick={() => onSelect(chat.id)}
        >
          {chat.isPinned ? (
            <Pin size={14} style={{ flexShrink: 0 }} fill="var(--text-primary)" color="var(--text-primary)" />
          ) : (
            <MessageSquare size={14} style={{ flexShrink: 0 }} color="var(--text-secondary)" />
          )}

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
                <span className="conversation-title">{chat.title || 'New Chat'}</span>
                {chat.updatedAt && (
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {formatTime(chat.updatedAt)}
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
      ))}
    </div>
  );
};

export default ConversationList;
