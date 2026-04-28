import { useRef, useCallback } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

export const useChatActions = ({
  messages,
  setMessages,
  setIsTyping,
  activeConversationId,
  setActiveConversationId,
  selectedModels,
  fetchConversations,
  refreshSubscription,
  setIsSubscriptionModalOpen,
  token,
  hasPlan
}) => {
  const abortControllerRef = useRef(null);

  const requirePlan = useCallback(() => {
    if (!hasPlan) {
      setIsSubscriptionModalOpen(true);
      return false;
    }
    return true;
  }, [hasPlan, setIsSubscriptionModalOpen]);

  const handleStopResponse = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
      toast.error('Response stopped');
    }
  }, [setIsTyping]);

  const handleEvaluate = useCallback(async (messageId) => {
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
  }, [setMessages]);

  const handleSendMessage = useCallback(async (prompt) => {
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
          { ...data, role: 'ai-group' },
        ]);
      }
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError') return;
      
      console.error('Error executing prompt:', err);
      setIsTyping(false);
      
      if (err.response?.status === 403) {
        setIsSubscriptionModalOpen(true);
        refreshSubscription();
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
  }, [
    messages, token, requirePlan, setMessages, setIsTyping, selectedModels, 
    activeConversationId, setActiveConversationId, fetchConversations, 
    setIsSubscriptionModalOpen, refreshSubscription
  ]);

  return {
    handleSendMessage,
    handleStopResponse,
    handleEvaluate,
    requirePlan
  };
};
