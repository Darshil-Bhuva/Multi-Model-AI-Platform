import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import ChatArea from "./components/ChatArea";
import MessageInput from "./components/MessageInput";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ShareModal from "./components/ShareModal";
import SettingsModal from "./components/SettingsModal";
import {
  Menu,
  Share,
  MoreHorizontal,
  User as UserIcon,
  Users,
  Pin,
  Flag,
  Trash2,
  Settings,
  Zap,
  Sparkles,
  X as CloseIcon,
  Camera,
  ChevronUp,
  Plus,
  LogOut,
  ChevronDown,
  Globe,
  Cpu,
} from "lucide-react";
import "./index.css";
import { t } from './translations';

const API_BASE = "http://localhost:5005/api/prompt";
const AUTH_BASE = "http://localhost:5005/api/auth";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [view, setView] = useState(token ? "chat" : "login"); // 'login' | 'signup' | 'chat'

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);

  const [selectedModels, setSelectedModels] = useState([]);

  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isTyping, setIsTyping] = useState(false);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatMenuOpen, setIsChatMenuOpen] = useState(false);
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [language, setLanguage] = useState(localStorage.getItem("language") || "english");

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);



  const fetchConversations = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      } else if (res.status === 401) {
        handleLogout();
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    }
  }, [token]);

  useEffect(() => {
    if (token && !user) {
      fetch(`http://localhost:5005/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && data._id) setUser(data);
        })
        .catch((err) => console.error("Error fetching user profile:", err));
    }
  }, [token, user]);

  useEffect(() => {
    if (token) {
      // Check for shared Group Chat URL
      const params = new URLSearchParams(window.location.search);
      const sharedChatId = params.get("c");
      if (sharedChatId) {
        setActiveConversationId(sharedChatId);
        window.history.replaceState({}, "", "/");
      }
      fetchConversations();
      setView("chat");
    }
  }, [token, fetchConversations]);

  const fetchHistory = useCallback(
    async (id) => {
      try {
        const res = await fetch(`${API_BASE}/history/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        const formattedMessages = [];
        data.forEach((item) => {
          formattedMessages.push({ role: "user", content: item.prompt });
          if (item.responses) {
            formattedMessages.push({ role: "ai-group", responses: item.responses, metrics: item.metrics });
          }
        });

        setMessages(formattedMessages);

        if (data.length > 0 && data[data.length - 1].modelsUsed) {
          setSelectedModels(data[data.length - 1].modelsUsed);
        }
      } catch (err) {
        console.error("Error fetching history:", err);
      }
    },
    [token],
  );

  useEffect(() => {
    if (activeConversationId) {
      fetchHistory(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId, fetchHistory]);

  const handleAuthSuccess = (data) => {
    setUser(data);
    setToken(data.token);
    localStorage.setItem("token", data.token);
    setView("chat");
  };

  

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    setConversations([]);
    setActiveConversationId(null);
    setMessages([]);
    setView("login");
  };

  const createNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setSelectedModels([]);
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleRenameSession = async (id, newTitle) => {
    try {
      const res = await fetch(`${API_BASE}/conversations/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newTitle }),
      });
      if (res.ok) {
        fetchConversations();
      }
    } catch (err) {
      console.error("Error renaming:", err);
    }
  };

  const handleDeleteSession = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/conversations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        if (activeConversationId === id) {
          createNewChat();
        }

        fetchConversations();
      }
    } catch (err) {
      console.error("Error deleting:", err);
    }
  };

  const handleClearHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/conversations`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setConversations([]);
        createNewChat();
        setIsSettingsModalOpen(false);
      }
    } catch (err) {
      console.error("Error clearing history:", err);
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(messages, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chat-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDropdownDelete = (e) => {
    e.stopPropagation();
    if (activeConversationId) {
      handleDeleteSession(activeConversationId);
    }
    setIsMenuOpen(false);
  };

  const handleStartGroupChat = (e) => {
    e.stopPropagation();
    if (!activeConversationId) {
      alert("Please start a chat first before generating a group chat link!");
    } else {
      const shareUrl = `${window.location.origin}/?c=${activeConversationId}`;
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => {
          alert(
            `Group Chat Link copied to clipboard!\n\n${shareUrl}\n\nShare this with your friends to collaborate!`,
          );
        })
        .catch((err) => {
          alert(`Your Group Chat Link is:\n\n${shareUrl}`);
        });
    }
    setIsMenuOpen(false);
    setIsChatMenuOpen(false);
  };

  const handlePinChat = async (e) => {
    e.stopPropagation();
    if (!activeConversationId) return setIsChatMenuOpen(false);

    const currentChat = conversations.find(
      (c) => c.id === activeConversationId,
    );
    const newPinnedState = currentChat ? !currentChat.isPinned : true;

    try {
      const res = await fetch(
        `${API_BASE}/conversations/${activeConversationId}/pin`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isPinned: newPinnedState }),
        },
      );
      if (res.ok) {
        fetchConversations();
      }
    } catch (err) {
      console.error("Error pinning chat:", err);
    }
    setIsChatMenuOpen(false);
  };



  const handleOpenSettings = (e) => {
    e.stopPropagation();
    setIsSettingsModalOpen(true);
    setIsMenuOpen(false);
  };

  const handleModelToggle = (modelKey) => {
    setSelectedModels(prev => {
      if (prev.includes(modelKey)) return prev.filter(m => m !== modelKey);
      return [...prev, modelKey];
    });
  };

  const handleSendMessage = async (prompt) => {
    if (!prompt.trim() || !token) return;

    const newMessages = [...messages, { role: "user", content: prompt }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const bodyPayload = {
        prompt,
        models: selectedModels.length > 0 ? selectedModels : ['gemini'],
      };

      if (activeConversationId) {
        bodyPayload.conversationId = activeConversationId;
      }

      const res = await fetch(`${API_BASE}/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyPayload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || data.message || "Failed to fetch response",
        );
      }

      if (!activeConversationId && data.conversationId) {
        setActiveConversationId(data.conversationId);
        fetchConversations();
      }

      if (data.responses) {
        setMessages((prev) => [
          ...prev,
          { role: "ai-group", responses: data.responses, metrics: data.metrics },
        ]);}
    } catch (err) {
      console.error("Error executing prompt:", err);
      const errStr = err.message || "Internal Error";
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: `❌ SERVER ERROR:\n\n${errStr}\n\n*If you haven't restarted your backend node console since yesterday, please stop your backend server and restart it!*`,
          model: "system",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  if (view === "login") {
    return (
      <Login
        onLogin={handleAuthSuccess}
        onSwitchToSignup={() => setView("signup")}
      />
    );
  }

  if (view === "signup") {
    return (
      <Signup
        onSignup={handleAuthSuccess}
        onSwitchToLogin={() => setView("login")}
      />
    );
  }

  return (
    <div className="app-container">
      <Sidebar
        conversations={conversations}
        activeId={activeConversationId}
        onSelect={(id) => {
          setActiveConversationId(id);
          if (window.innerWidth <= 768) setIsSidebarOpen(false);
        }}
        onNewChat={createNewChat}
        isOpen={isSidebarOpen}
        onRename={handleRenameSession}
        onDelete={handleDeleteSession}
        onLogout={handleLogout}
        selectedModels={selectedModels}
        onModelSelect={handleModelToggle}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        language={language}
      />

      <main className="main-content">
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

        <ChatArea
          messages={messages}
          isTyping={isTyping}
          onHintClick={handleSendMessage}
          selectedModels={selectedModels}
          user={user}
          language={language}
        />

        {messages.length > 0 && (
          <div className="input-container-wrapper">
            <MessageInput
              onSend={handleSendMessage}
              disabled={isTyping}
              language={language}
              selectedModels={selectedModels}
            />
          </div>
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        onClearHistory={handleClearHistory}
        onExportData={handleExportData}
        theme={theme}
        setTheme={setTheme}
        language={language}
        setLanguage={setLanguage}
      />
    </div>
  );
}

export default App;
