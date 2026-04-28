import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ChatArea from '../components/chat/ChatArea';
import MessageInput from '../components/chat/MessageInput';
import SettingsModal from '../components/modals/SettingsModal';
import SubscriptionModal from '../components/modals/SubscriptionModal';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import { useConversationActions } from '../hooks/useConversationActions';
import { useChatActions } from '../hooks/useChatActions';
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
  const { theme, setTheme } = useTheme();

  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatMenuOpen, setIsChatMenuOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [subDetails, setSubDetails] = useState(null);

  // Subscription Details
  useEffect(() => {
    if (token) {
      api.get('/subscription/details')
        .then(res => setSubDetails(res.data))
        .catch(() => setSubDetails(null));
    }
  }, [token]);

  // Initial Data Fetch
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

  // History Fetching
  useEffect(() => {
    if (activeConversationId) {
      fetchHistory(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId, fetchHistory, setMessages]);

  // Hook Instantiation
  const convActions = useConversationActions(
    fetchConversations, 
    createNewChat, 
    activeConversationId, 
    conversations, 
    setConversations
  );

  const chatActions = useChatActions({
    messages, setMessages, setIsTyping, activeConversationId, 
    setActiveConversationId, selectedModels, fetchConversations, 
    refreshSubscription, setIsSubscriptionModalOpen, token, hasPlan
  });

  const handleClearHistory = async () => {
    await convActions.handleClearHistory();
    setIsSettingsModalOpen(false);
  };

  const handleExportData = useCallback(() => {
    const dataStr = JSON.stringify(messages, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported');
  }, [messages]);

  const handleModelToggle = useCallback((modelKey) => {
    setSelectedModels(prev => {
      if (prev.includes(modelKey)) return prev.filter(m => m !== modelKey);
      return [...prev, modelKey];
    });
  }, [setSelectedModels]);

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
        onRename={convActions.handleRenameSession}
        onDelete={convActions.handleDeleteSession}
        onLogout={handleLogout}
        selectedModels={selectedModels}
        onModelSelect={handleModelToggle}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      <main className="main-content">
        <Header
          conversations={conversations}
          activeConversationId={activeConversationId}
          handlePinChat={(e) => convActions.handlePinChat(activeConversationId)}
          handleDropdownDelete={(e) => convActions.handleDeleteSession(activeConversationId)}
          handleLogout={handleLogout}
          setIsSubscriptionModalOpen={setIsSubscriptionModalOpen}
          isChatMenuOpen={isChatMenuOpen}
          setIsChatMenuOpen={setIsChatMenuOpen}
          isMenuOpen={isMenuOpen}
          setIsMenuOpen={setIsMenuOpen}
        />

        <ChatArea
          messages={messages}
          isTyping={isTyping}
          onHintClick={(hint) => chatActions.handleSendMessage(hint)}
          selectedModels={selectedModels}
          user={user}
          onEvaluate={chatActions.handleEvaluate}
        />

        {messages.length > 0 && (
          <div className="input-container-wrapper">
            <MessageInput
              onSend={chatActions.handleSendMessage}
              onStop={chatActions.handleStopResponse}
              disabled={isTyping}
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
