import { useCallback } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

export const useConversationActions = (fetchConversations, createNewChat, activeConversationId, conversations, setConversations) => {
  const handleRenameSession = useCallback(async (id, newTitle) => {
    try {
      await api.put(`/prompt/conversations/${id}`, { title: newTitle });
      fetchConversations();
      toast.success('Conversation renamed');
    } catch (err) {
      toast.error('Failed to rename conversation');
    }
  }, [fetchConversations]);

  const handleDeleteSession = useCallback(async (id) => {
    try {
      await api.delete(`/prompt/conversations/${id}`);
      if (activeConversationId === id) createNewChat();
      fetchConversations();
      toast.success('Conversation deleted');
    } catch (err) {
      toast.error('Failed to delete conversation');
    }
  }, [activeConversationId, createNewChat, fetchConversations]);

  const handleClearHistory = useCallback(async () => {
    try {
      await api.delete('/prompt/conversations');
      setConversations([]);
      createNewChat();
      toast.success('History cleared');
    } catch (err) {
      toast.error('Failed to clear history');
    }
  }, [createNewChat, setConversations]);

  const handlePinChat = useCallback(async (id) => {
    if (!id) return;

    const currentChat = conversations.find(c => c.id === id);
    const newPinnedState = currentChat ? !currentChat.isPinned : true;

    try {
      await api.put(`/prompt/conversations/${id}/pin`, { isPinned: newPinnedState });
      fetchConversations();
      toast.success(newPinnedState ? 'Chat pinned' : 'Chat unpinned');
    } catch (err) {
      toast.error('Failed to pin chat');
    }
  }, [conversations, fetchConversations]);

  return {
    handleRenameSession,
    handleDeleteSession,
    handleClearHistory,
    handlePinChat
  };
};
