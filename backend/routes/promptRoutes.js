import express from "express";
import executeModels from "../services/modelExecutor.js";
import PromptHistory from "../models/PromptHistory.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Execute prompt
router.post("/execute", protect, async (req, res) => {
  try {
    const { prompt, models, conversationId } = req.body;
    const user = req.user;
    
    // Check for active subscription
    const hasPlan = user.isSubscribed || user.plan === 'trialing';
    if (!hasPlan) {
      return res.status(403).json({ 
        message: user.plan === 'monthly' 
          ? "Your payment has failed or subscription is inactive. Please complete payment to continue." 
          : "Subscription required to use AI models. Please subscribe to continue." 
      });
    }

    user.checkAndResetUsage();

    console.log("Received prompt execution request:", { prompt, models, conversationId });
    const { responses, metrics } = await executeModels(prompt, models);
    console.log("Model execution responses:", responses);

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

    user.dailyUsage.messages.count += 1;
    await user.save();

    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all conversations (grouped by conversationId)
router.get("/conversations", protect, async (req, res) => {
  try {
    const conversations = await PromptHistory.aggregate([
      { $match: { userId: req.user._id } },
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

    const formatted = conversations.map(c => ({
      id: c._id,
      title: c.customTitle || c.firstPrompt.substring(0, 30) + (c.firstPrompt.length > 30 ? "..." : ""),
      updatedAt: c.latestMessageAt,
      isPinned: c.isPinned || false
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rename conversation
router.put("/conversations/:id", protect, async (req, res) => {
  try {
    const { title } = req.body;
    const result = await PromptHistory.updateMany(
      { conversationId: req.params.id, userId: req.user._id },
      { $set: { title } }
    );
    if (result.matchedCount > 0) {
      res.json({ success: true, title });
    } else {
      res.status(404).json({ message: "Conversation not found" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle Pin
router.put("/conversations/:id/pin", protect, async (req, res) => {
  try {
    const { isPinned } = req.body;
    await PromptHistory.updateMany(
      { conversationId: req.params.id, userId: req.user._id },
      { $set: { isPinned } }
    );
    res.json({ success: true, isPinned });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Delete conversation
router.delete("/conversations/:id", protect, async (req, res) => {
  try {
    const result = await PromptHistory.deleteMany({ conversationId: req.params.id, userId: req.user._id });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete all conversations for user
router.delete("/conversations", protect, async (req, res) => {
  try {
    const result = await PromptHistory.deleteMany({ userId: req.user._id });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get history for a specific conversation
router.get("/history/:conversationId", protect, async (req, res) => {
  try {
    const history = await PromptHistory.find({ 
      conversationId: req.params.conversationId,
      userId: req.user._id
    }).sort({ createdAt: 1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;