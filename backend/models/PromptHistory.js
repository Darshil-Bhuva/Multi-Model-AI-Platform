const mongoose = require("mongoose");

const promptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  conversationId: { type: String, default: () => new mongoose.Types.ObjectId().toHexString() },
  title: String,
  prompt: String,
  modelsUsed: [String],
  responses: Object,
  metrics: Object,
  isPinned: { type: Boolean, default: false },
  isArchived: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("PromptHistory", promptSchema);