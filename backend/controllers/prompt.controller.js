import * as promptService from '../services/prompt.service.js';

export const executePrompt = async (req, res) => {
  try {
    const { prompt, models, conversationId } = req.body;
    const user = req.user;

    if (!user.isSubscribed) {
      return res.status(403).json({
        message: user.plan === 'monthly'
          ? "Your payment has failed or subscription is inactive. Please complete payment to continue."
          : "Subscription required to use AI models. Please subscribe to continue."
      });
    }

    console.log("Received prompt execution request:", { prompt, models, conversationId });

    const history = await promptService.executePrompt(user, prompt, models, conversationId);
    console.log("Model execution responses:", history);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getConversations = async (req, res) => {
  try {
    const formatted = await promptService.getConversations(req.user._id);
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const renameConversation = async (req, res) => {
  try {
    const { title } = req.body;
    const result = await promptService.renameConversation(req.user._id, req.params.id, title);
    if (result.matchedCount > 0) {
      res.json({ success: true, title });
    } else {
      res.status(404).json({ message: "Conversation not found" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const togglePin = async (req, res) => {
  try {
    const { isPinned } = req.body;
    await promptService.togglePin(req.user._id, req.params.id, isPinned);
    res.json({ success: true, isPinned });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteConversation = async (req, res) => {
  try {
    const result = await promptService.deleteConversation(req.user._id, req.params.id);
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAllConversations = async (req, res) => {
  try {
    const result = await promptService.deleteAllConversations(req.user._id);
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getHistory = async (req, res) => {
  try {
    const history = await promptService.getHistory(req.user._id, req.params.conversationId);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const evaluateResponse = async (req, res) => {
  try {
    const history = await promptService.evaluateResponse(req.user, req.params.id);
    console.log("Model evaluation responses:", history);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
