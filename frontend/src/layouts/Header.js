import React from 'react';
import {
  MoreHorizontal,
  User as UserIcon,
  Users,
  Pin,
  Trash2,
  X as CloseIcon,
  Camera,
  ChevronUp,
  Plus,
  LogOut,
} from "lucide-react";
import { t } from '../utils/translations';

const Header = ({
  user,
  language,
  conversations,
  activeConversationId,
  createNewChat,
  handleStartGroupChat,
  handlePinChat,
  handleDropdownDelete,
  handleLogout,
  setIsSettingsModalOpen,
  isChatMenuOpen,
  setIsChatMenuOpen,
  isMenuOpen,
  setIsMenuOpen
}) => {
  return (
    <header className="main-header">
      <div className="header-controls">
        <button
          className="mobile-menu-btn"
          onClick={() => createNewChat()}
          title={t('New Chat', language)}
        >
          <Plus size={20} />
        </button>
      </div>
      <div
        className="header-actions"
        style={{ display: "flex", alignItems: "center", gap: "16px" }}
      >
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setIsChatMenuOpen(!isChatMenuOpen)}
            className="icon-btn"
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
                onClick={(e) => {
                  e.stopPropagation();
                  setIsChatMenuOpen(false);
                }}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 999,
                  cursor: "default",
                }}
              />
              <div
                className="nav-dropdown-menu"
                style={{
                  width: "220px",
                  right: 0,
                  padding: "8px",
                  zIndex: 1000,
                }}
              >
                <button
                  className="dropdown-item"
                  onClick={(e) => {
                    handleStartGroupChat(e);
                    setIsChatMenuOpen(false);
                  }}
                >
                  <Users size={16} /> {t('Start a group chat', language)}
                </button>
                <button className="dropdown-item" onClick={handlePinChat}>
                  <Pin size={16} />{" "}
                  {conversations.find((c) => c.id === activeConversationId)
                    ?.isPinned
                    ? t('Unpin chat', language)
                    : t('Pin chat', language)}
                </button>

                <hr
                  style={{
                    border: "none",
                    borderBottom: "1px solid var(--border-color)",
                    margin: "4px 0",
                  }}
                />
                <button
                  onClick={handleDropdownDelete}
                  className="dropdown-item danger"
                >
                  <Trash2 size={16} /> {t('Delete Chat', language)}
                </button>
              </div>
            </React.Fragment>
          )}
        </div>

        <div style={{ position: "relative" }}>
          <div
            className="profile-photo"
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #bb86fc, #9c4dcc)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 600,
              fontSize: "14px",
              cursor: "pointer",
              marginLeft: "8px",
              zIndex: 10,
            }}
          >
            {user?.name ? (
              user.name.charAt(0).toUpperCase()
            ) : (
              <UserIcon size={18} />
            )}
          </div>

          {isMenuOpen && (
            <React.Fragment>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(false);
                }}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 999,
                  cursor: "default",
                }}
              />
              <div
                className="google-profile-menu"
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: "absolute",
                  top: "100%",
                  right: 0,
                  marginTop: "12px",
                  width: "350px",
                  backgroundColor: "var(--bg-secondary)",
                  borderRadius: "24px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                  zIndex: 1000,
                  overflow: "hidden",
                  padding: "16px 0 0 0",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "16px",
                    right: "16px",
                    cursor: "pointer",
                    color: "var(--text-primary)",
                  }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <CloseIcon size={20} />
                </div>

                <div
                  style={{ textAlign: "center", padding: "0 24px 16px" }}
                >
                  <div
                    style={{
                      fontSize: "13px",
                      color: "var(--text-primary)",
                      marginBottom: "16px",
                      fontWeight: 500,
                    }}
                  >
                    {user?.email || "user@example.com"}
                  </div>

                  <div
                    style={{
                      position: "relative",
                      width: "70px",
                      height: "70px",
                      margin: "0 auto 12px",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "50%",
                        background:
                          "linear-gradient(135deg, #D81B60, #bb86fc)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "32px",
                        color: "#fff",
                      }}
                    >
                      {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        right: 0,
                        backgroundColor: "var(--bg-tertiary)",
                        borderRadius: "50%",
                        padding: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--text-primary)",
                      }}
                    >
                      <Camera size={14} />
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: "20px",
                      color: "var(--text-primary)",
                      marginBottom: "16px",
                      fontWeight: 500,
                    }}
                  >
                    Hi, {user?.name ? user.name.split(" ")[0] : "User"}!
                  </div>

                  <button
                    style={{
                      backgroundColor: "transparent",
                      border: "1px solid var(--text-secondary)",
                      borderRadius: "100px",
                      color: "#8ab4f8",
                      padding: "8px 24px",
                      fontSize: "14px",
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMenuOpen(false);
                      setIsSettingsModalOpen(true);
                    }}
                  >
                    Manage your Platform Account
                  </button>
                </div>

                <div
                  style={{
                    backgroundColor: "var(--bg-primary)",
                    borderTop: "1px solid var(--border-color)",
                    borderBottom: "1px solid var(--border-color)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 24px",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        color: "var(--text-primary)",
                        fontWeight: 500,
                      }}
                    >
                      Hide active accounts
                    </span>
                    <ChevronUp size={16} color="var(--text-primary)" />
                  </div>

                  <div
                    style={{
                      padding: "8px 24px 12px",
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "50%",
                        background:
                          "linear-gradient(135deg, #00acc1, #00796b)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontSize: "14px",
                      }}
                    >
                      {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "var(--text-primary)",
                          fontWeight: 500,
                        }}
                      >
                        {user?.name || "User"}
                      </div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {user?.email || "user@example.com"}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "14px 24px",
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      borderTop: "1px solid var(--border-color)",
                      cursor: "pointer",
                      color: "var(--text-primary)",
                    }}
                    onClick={() => {
                      alert("Add account mock");
                      setIsMenuOpen(false);
                    }}
                  >
                    <Plus size={18} />
                    <span style={{ fontSize: "14px", fontWeight: 500 }}>
                      Add another account
                    </span>
                  </div>

                  <div
                    onClick={handleLogout}
                    style={{
                      padding: "14px 24px",
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      borderTop: "1px solid var(--border-color)",
                      cursor: "pointer",
                      color: "var(--text-primary)",
                    }}
                  >
                    <LogOut size={18} />
                    <span style={{ fontSize: "14px", fontWeight: 500 }}>
                      Sign out of all accounts
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    textAlign: "center",
                    padding: "16px",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Privacy Policy &bull; Terms of Service
                </div>
              </div>
            </React.Fragment>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
