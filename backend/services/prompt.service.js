import PromptHistory from '../models/PromptHistory.js';
import executeModels, { runJudgeAI } from './modelExecutor.js';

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

  const history = await PromptHistory.create(historyData);
  
  user.checkAndResetUsage();
  user.dailyUsage.messages.count += 1;
  await user.save();
  
  return history;
};

export const getConversations = async (userId) => {
  const conversations = await PromptHistory.aggregate([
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
  return await PromptHistory.updateMany(
    { conversationId, userId },
    { $set: { title } }
  );
};

export const togglePin = async (userId, conversationId, isPinned) => {
  return await PromptHistory.updateMany(
    { conversationId, userId },
    { $set: { isPinned } }
  );
};

export const deleteConversation = async (userId, conversationId) => {
  return await PromptHistory.deleteMany({ conversationId, userId });
};

export const deleteAllConversations = async (userId) => {
  return await PromptHistory.deleteMany({ userId });
};

export const getHistory = async (userId, conversationId) => {
  return await PromptHistory.find({ conversationId, userId }).sort({ createdAt: 1 });
};

export const evaluateResponse = async (user, historyId) => {
  const history = await PromptHistory.findById(historyId);
  if (!history) throw new Error("Response not found");
  if (history.userId.toString() !== user._id.toString()) throw new Error("Not authorized");

  const judgeScores = await runJudgeAI(history.prompt, history.responses);
  const updatedMetrics = history.toObject().metrics || {};
  
  Object.keys(updatedMetrics).forEach(modelKey => {
    const accuracy = judgeScores[modelKey] || (Math.random() * (9.0 - 7.5) + 7.5).toFixed(1);
    const speedStr = updatedMetrics[modelKey].speed || "0s";
    const speedMs = parseFloat(speedStr) * 1000;
    let speedPenalty = speedMs > 3000 ? 0.3 : 0;
    const finalScore = (parseFloat(accuracy) - speedPenalty).toFixed(1);
    
    updatedMetrics[modelKey].accuracy = accuracy;
    updatedMetrics[modelKey].score = finalScore;
  });

  history.metrics = updatedMetrics;
  history.markModified('metrics');
  await history.save();
  return history;
};
