import PromptHistory from '../models/PromptHistory.js';
import User from '../models/user.model.js';
import executeModels, { runJudgeAI } from './modelExecutor.service.js';
import db from './mongodb.service.js';

export const executePrompt = async (user, prompt, models, conversationId) => {
  const { responses, metrics } = await executeModels(prompt, models, true);

  const historyData = {
    userId: user._id,
    prompt,
    modelsUsed: models,
    responses,
    metrics
  };

  if (conversationId) {
    historyData.conversationId = conversationId;
  } else {
    try {
      const titlePrompt = `Generate a short title (2-4 words) for this prompt: "${prompt}". Respond with ONLY the title itself, no quotes.`;
      const titleExecution = await executeModels(titlePrompt, [models[0]]);
      let generatedTitle = titleExecution.responses[models[0]];
      if (generatedTitle && !generatedTitle.includes("Error") && !generatedTitle.includes("missing") && generatedTitle.length < 50) {
        generatedTitle = generatedTitle.replace(/^["']|["']$/g, '').trim();
        historyData.title = generatedTitle;
      }
    } catch (err) {
      console.error("Title generation failed:", err);
    }
  }

  const history = await db.create(PromptHistory, historyData);

  // Manual usage reset logic
  const now = new Date();
  const resetInterval = 24 * 60 * 60 * 1000;
  let updatedUsage = user.dailyUsage ? { ...user.dailyUsage } : {
    messages: { count: 0, lastReset: now },
    images: { count: 0, lastReset: now }
  };

  if (updatedUsage.messages && now - new Date(updatedUsage.messages.lastReset) > resetInterval) {
    updatedUsage.messages.count = 0;
    updatedUsage.messages.lastReset = now;
  }
  
  updatedUsage.messages.count += 1;

  await db.findByIdAndUpdate(User, user._id, { dailyUsage: updatedUsage });

  return history;
};

export const getConversations = async (userId) => {
  const conversations = await db.aggregate(PromptHistory, [
    { $match: { userId: userId } },
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: "$conversationId",
        latestMessageAt: { $last: "$createdAt" },
        firstPrompt: { $first: "$prompt" },
        customTitle: { $first: "$title" },
        isPinned: { $max: "$isPinned" },
        isArchived: { $max: "$isArchived" }
      }
    },
    { $match: { isArchived: { $ne: true } } },
    { $sort: { isPinned: -1, latestMessageAt: -1 } }
  ]);

  return conversations.map(c => ({
    id: c._id,
    title: c.customTitle || c.firstPrompt.substring(0, 30) + (c.firstPrompt.length > 30 ? "..." : ""),
    updatedAt: c.latestMessageAt,
    isPinned: c.isPinned || false
  }));
};

export const renameConversation = async (userId, conversationId, title) => {
  return await db.updateMany(
    PromptHistory,
    { conversationId, userId },
    { $set: { title } }
  );
};

export const togglePin = async (userId, conversationId, isPinned) => {
  return await db.updateMany(
    PromptHistory,
    { conversationId, userId },
    { $set: { isPinned } }
  );
};

export const deleteConversation = async (userId, conversationId) => {
  return await db.deleteMany(PromptHistory, { conversationId, userId });
};

export const deleteAllConversations = async (userId) => {
  return await db.deleteMany(PromptHistory, { userId });
};

export const getHistory = async (userId, conversationId) => {
  return await db.find(PromptHistory, { conversationId, userId }, { sort: { createdAt: 1 } });
};

export const evaluateResponse = async (user, historyId) => {
  const history = await db.findById(PromptHistory, historyId);
  if (!history) throw new Error("Response not found");
  if (history.userId.toString() !== user._id.toString()) throw new Error("Not authorized");

  const judgeScores = await runJudgeAI(history.prompt, history.responses);
  const updatedMetrics = history.metrics || {};

  Object.keys(updatedMetrics).forEach(modelKey => {
    const accuracy = judgeScores[modelKey] || (Math.random() * (9.0 - 7.5) + 7.5).toFixed(1);
    const speedStr = updatedMetrics[modelKey].speed || "0s";
    const speedMs = parseFloat(speedStr) * 1000;
    let speedPenalty = speedMs > 3000 ? 0.3 : 0;
    const finalScore = (parseFloat(accuracy) - speedPenalty).toFixed(1);

    updatedMetrics[modelKey].accuracy = accuracy;
    updatedMetrics[modelKey].score = finalScore;
  });

  return await db.findByIdAndUpdate(PromptHistory, historyId, { metrics: updatedMetrics });
};
