import React, { useState, useEffect, useCallback } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Sidebar from "./layouts/Sidebar";
import Header from "./layouts/Header";
import ChatArea from "./components/chat/ChatArea";
import MessageInput from "./components/chat/MessageInput";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ShareModal from "./components/modals/ShareModal";
import SettingsModal from "./components/modals/SettingsModal";

import "./index.css";

const API_BASE = "http://localhost:5005/api/prompt";
const AUTH_BASE = "http://localhost:5005/api/auth";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  const navigate = useNavigate();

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
    navigate("/");
  };



  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    setConversations([]);
    setActiveConversationId(null);
    setMessages([]);
    navigate("/login");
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
        ]);
      }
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

  const chatInterface = (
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
        <Header
          user={user}
          language={language}
          conversations={conversations}
          activeConversationId={activeConversationId}
          createNewChat={createNewChat}
          handleStartGroupChat={handleStartGroupChat}
          handlePinChat={handlePinChat}
          handleDropdownDelete={handleDropdownDelete}
          handleLogout={handleLogout}
          setIsSettingsModalOpen={setIsSettingsModalOpen}
          isChatMenuOpen={isChatMenuOpen}
          setIsChatMenuOpen={setIsChatMenuOpen}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
        />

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

  return (
    <Routes>
      <Route path="/login" element={
        token ? <Navigate to="/" /> : <Login onLogin={handleAuthSuccess} onSwitchToSignup={() => navigate("/signup")} />
      } />
      <Route path="/signup" element={
        token ? <Navigate to="/" /> : <Signup onSignup={handleAuthSuccess} onSwitchToLogin={() => navigate("/login")} />
      } />
      <Route path="/" element={
        token ? chatInterface : <Navigate to="/login" />
      } />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
