import React from 'react';
import { MoreHorizontal, Pin, Trash2 } from 'lucide-react';

const ChatActionsMenu = ({ 
  isChatMenuOpen, 
  setIsChatMenuOpen, 
  handlePinChat, 
  handleDropdownDelete, 
  isPinned 
}) => {
  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setIsChatMenuOpen(!isChatMenuOpen)}
        className="icon-btn chat-actions-trigger"
        style={{
          background: "transparent",
          border: "none",
          color: "var(--text-secondary)",
          cursor: "pointer",
        }}
      >
        <MoreHorizontal size={20} />
      </button>
      {isChatMenuOpen && (
        <React.Fragment>
          <div
            onClick={(e) => { e.stopPropagation(); setIsChatMenuOpen(false); }}
            style={{ position: "fixed", inset: 0, zIndex: 999, cursor: "default" }}
          />
          <div
            className="nav-dropdown-menu"
            style={{ width: "220px", right: 0, padding: "8px", zIndex: 1000 }}
          >
            <button className="dropdown-item" onClick={handlePinChat}>
              <Pin size={16} />{" "}
              {isPinned ? 'Unpin chat' : 'Pin chat'}
            </button>
            <hr style={{ border: "none", borderBottom: "1px solid var(--border-color)", margin: "4px 0" }} />
            <button onClick={handleDropdownDelete} className="dropdown-item danger">
              <Trash2 size={16} /> Delete Chat
            </button>
          </div>
        </React.Fragment>
      )}
    </div>
  );
};

export default ChatActionsMenu;
