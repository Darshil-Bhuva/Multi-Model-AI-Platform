import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ChatArea from '../components/chat/ChatArea';
import MessageInput from '../components/chat/MessageInput';
import SettingsModal from '../components/modals/SettingsModal';
import SubscriptionModal from '../components/modals/SubscriptionModal';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { Toaster, toast } from 'react-hot-toast';

const MainLayout = () => {
  const { user, token, handleLogout, hasPlan, refreshSubscription } = useAuth();
  const {
    conversations, fetchConversations, setConversations,
    activeConversationId, setActiveConversationId,
    messages, setMessages, fetchHistory,
    selectedModels, setSelectedModels,
    isTyping, setIsTyping,
    createNewChat
  } = useChat();
  const { theme, setTheme, language, setLanguage } = useTheme();

  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatMenuOpen, setIsChatMenuOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [subDetails, setSubDetails] = useState(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (token) {
      api.get('/subscription/details')
        .then(res => setSubDetails(res.data))
        .catch(() => setSubDetails(null));
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      const params = new URLSearchParams(window.location.search);
      const sharedChatId = params.get('c');
      if (sharedChatId) {
        setActiveConversationId(sharedChatId);
        window.history.replaceState({}, '', '/');
      }
      fetchConversations();
    }
  }, [token, fetchConversations, setActiveConversationId]);

  useEffect(() => {
    if (activeConversationId) {
      fetchHistory(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId, fetchHistory, setMessages]);

  const handleRenameSession = async (id, newTitle) => {
    try {
      await api.put(`/prompt/conversations/${id}`, { title: newTitle });
      fetchConversations();
      toast.success('Conversation renamed');
    } catch (err) {
      toast.error('Failed to rename conversation');
    }
  };

  const handleDeleteSession = async (id) => {
    try {
      await api.delete(`/prompt/conversations/${id}`);
      if (activeConversationId === id) createNewChat();
      fetchConversations();
      toast.success('Conversation deleted');
    } catch (err) {
      toast.error('Failed to delete conversation');
    }
  };

  const handleClearHistory = async () => {
    try {
      await api.delete('/prompt/conversations');
      setConversations([]);
      createNewChat();
      setIsSettingsModalOpen(false);
      toast.success('History cleared');
    } catch (err) {
      toast.error('Failed to clear history');
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(messages, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chat-export.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported');
  };

  const handleDropdownDelete = (e) => {
    e.stopPropagation();
    if (activeConversationId) {
      handleDeleteSession(activeConversationId);
    }
    setIsMenuOpen(false);
  };



  const handlePinChat = async (e) => {
    e.stopPropagation();
    if (!activeConversationId) return setIsChatMenuOpen(false);

    const currentChat = conversations.find(c => c.id === activeConversationId);
    const newPinnedState = currentChat ? !currentChat.isPinned : true;

    try {
      await api.put(`/prompt/conversations/${activeConversationId}/pin`, { isPinned: newPinnedState });
      fetchConversations();
      toast.success(newPinnedState ? 'Chat pinned' : 'Chat unpinned');
    } catch (err) {
      toast.error('Failed to pin chat');
    }
    setIsChatMenuOpen(false);
  };

  const handleModelToggle = (modelKey) => {
    setSelectedModels(prev => {
      if (prev.includes(modelKey)) return prev.filter(m => m !== modelKey);
      return [...prev, modelKey];
    });
  };

  // Gate: check subscription before chat
  const requirePlan = (action) => {
    if (!hasPlan) {
      setIsSubscriptionModalOpen(true);
      return false;
    }
    return true;
  };

  const handleHintClickGated = (hint, model) => {
    if (!requirePlan()) return;
    handleSendMessage(hint);
  };

  const handleStopResponse = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
      toast.error('Response stopped');
    }
  };

  const handleEvaluate = async (messageId) => {
    try {
      const res = await api.post(`/prompt/evaluate/${messageId}`);
      const updatedMessage = res.data;

      setMessages(prev => prev.map(msg => {
        if (msg._id === messageId) {
          return { ...msg, metrics: updatedMessage.metrics };
        }
        return msg;
      }));

      toast.success('Evaluation generated!');
    } catch (err) {
      console.error('Evaluation error:', err);
      toast.error('Failed to generate evaluation');
    }
  };

  const handleSendMessage = async (prompt) => {
    if (!prompt.trim() || !token) return;
    if (!requirePlan()) return;

    const newMessages = [...messages, { role: 'user', content: prompt }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const bodyPayload = {
        prompt,
        models: selectedModels.length > 0 ? selectedModels : ['openrouter-free'],
      };

      if (activeConversationId) {
        bodyPayload.conversationId = activeConversationId;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const res = await api.post('/prompt/execute', bodyPayload, {
        signal: controller.signal
      });
      const data = res.data;

      if (!activeConversationId && data.conversationId) {
        setActiveConversationId(data.conversationId);
        fetchConversations();
      }

      if (data.responses) {
        setMessages(prev => [
          ...prev,
          { ...data, role: 'ai-group' }, // Spread all data (including _id) and set role
        ]);
      }
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError') {
        console.log('Request aborted');
        return;
      }
      console.error('Error executing prompt:', err);
      setIsTyping(false);
      if (err.response?.status === 403) {
        setIsSubscriptionModalOpen(true);
        refreshSubscription(); // Sync local state with DB
        return;
      }

      const errStr = err.response?.data?.message || err.message || 'Internal Error';
      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          content: `❌ SERVER ERROR:\n\n${errStr}\n\n*If you haven't restarted your backend node console since yesterday, please stop your backend server and restart it!*`,
          model: 'system',
        },
      ]);
      toast.error('Failed to send message');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      <Toaster position="top-right" toastOptions={{ duration: 3000, success: { duration: 1000 }, error: { duration: 2000 } }} />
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
          language={language}
          conversations={conversations}
          activeConversationId={activeConversationId}
          createNewChat={createNewChat}
          handlePinChat={handlePinChat}
          handleDropdownDelete={handleDropdownDelete}
          handleLogout={handleLogout}
          setIsSettingsModalOpen={setIsSettingsModalOpen}
          setIsSubscriptionModalOpen={setIsSubscriptionModalOpen}
          isChatMenuOpen={isChatMenuOpen}
          setIsChatMenuOpen={setIsChatMenuOpen}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
        />

        <ChatArea
          messages={messages}
          isTyping={isTyping}
          onHintClick={handleHintClickGated}
          selectedModels={selectedModels}
          user={user}
          language={language}
          onEvaluate={handleEvaluate}
        />

        {messages.length > 0 && (
          <div className="input-container-wrapper">
            <MessageInput
              onSend={handleSendMessage}
              onStop={handleStopResponse}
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
        isPastDue={subDetails?.subscriptionStatus === 'past_due' || subDetails?.subscriptionStatus === 'unpaid'}
      />

      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
      />
    </div>
  );
};

export default MainLayout;
