import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../services/api';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(() => {
    return localStorage.getItem('activeChatId') || null;
  });
  const [messages, setMessages] = useState([]);
  const [selectedModels, setSelectedModels] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (activeConversationId) {
      localStorage.setItem('activeChatId', activeConversationId);
    } else {
      localStorage.removeItem('activeChatId');
    }
  }, [activeConversationId]);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await api.get('/prompt/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error("Error fetching conversations", err);
    }
  }, []);

  const fetchHistory = useCallback(async (id) => {
    try {
      const res = await api.get(`/prompt/history/${id}`);
      const formattedMessages = [];
      res.data.forEach((item) => {
        formattedMessages.push({ role: "user", content: item.prompt });
        if (item.responses) {
          formattedMessages.push({ 
            _id: item._id, 
            role: "ai-group", 
            responses: item.responses, 
            metrics: item.metrics 
          });
        }
      });
      setMessages(formattedMessages);
      if (res.data.length > 0 && res.data[res.data.length - 1].modelsUsed) {
        setSelectedModels(res.data[res.data.length - 1].modelsUsed);
      }
    } catch (err) {
      console.error("Error fetching history", err);
    }
  }, []);

  const createNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setSelectedModels([]);
  };

  return (
    <ChatContext.Provider value={{
      conversations, setConversations, fetchConversations,
      activeConversationId, setActiveConversationId,
      messages, setMessages, fetchHistory,
      selectedModels, setSelectedModels,
      isTyping, setIsTyping,
      createNewChat
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
