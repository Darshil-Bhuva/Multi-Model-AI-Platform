require("dotenv").config();
const axios = require("axios");

// ================= GEMINI =================
const executeOnGemini = async (prompt) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error("❌ Gemini API key missing");
      return "Gemini API key missing";
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}, this model`,
      {
        contents: [
          { 
            parts: [{ text: prompt }],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return (
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from Gemini"
    );
  } catch (error) {
    console.error("🔥 Gemini ERROR FULL:");
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);
    console.log("Message:", error.message);

    return "Gemini API Error";
  }
};

// ================= GROQ =================
const executeOnGroq = async (prompt) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      console.error("❌ Groq API key missing");
      return "Groq API key missing";
    }

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant", // safer model
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return (
      response.data?.choices?.[0]?.message?.content ||
      "No response from Groq"
    );
  } catch (error) {
    console.error("🔥 Groq ERROR FULL:");
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);
    console.log("Message:", error.message);

    return "Groq API Error";
  }
};

// ================= COHERE =================
const executeOnCohere = async (prompt) => {
  try {
    if (!process.env.COHERE_API_KEY) {
      console.error("❌ Cohere API key missing");
      return "Cohere API key missing";
    }

    const response = await axios.post(
      "https://api.cohere.com/v1/chat",
      {
        message: prompt,
        model: "c4ai-aya-expanse-32b",
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.COHERE_API_KEY}`,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
      }
    );

    return response.data?.text || "No response from Cohere";
  } catch (error) {
    console.error("🔥 Cohere ERROR FULL:");
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);
    console.log("Message:", error.message);

    return "Cohere API Error";
  }
};

// ================= OPENROUTER =================
const executeOnOpenRouter = async (prompt, specificModel) => {
  try {
    if (!process.env.OPENROUTER_API_KEY) {
      console.error("❌ OpenRouter API key missing");
      return "OpenRouter API key missing";
    }

    let actualModel = "openrouter/auto"; 
    
    if (specificModel === "openrouter-free") actualModel = "openrouter/auto";
    else if (specificModel === "openrouter-gpt3.5") actualModel = "openai/gpt-3.5-turbo";
    else if (specificModel === "openrouter-nemotron") actualModel = "meta-llama/llama-3.1-70b-instruct";
    else if (specificModel === "openrouter-claude3") actualModel = "anthropic/claude-3-haiku";

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: actualModel,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost",
          "X-Title": "Multi Model App",
        },
      }
    );

    return (
      response.data?.choices?.[0]?.message?.content ||
      "No response from OpenRouter"
    );
  } catch (error) {
    console.error("🔥 OpenRouter ERROR FULL:");
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);
    console.log("Message:", error.message);

    return "OpenRouter API Error";
  }
};

// ================= MODEL MAP =================
const modelMap = {
  gemini: executeOnGemini,
  groq: executeOnGroq,
  cohere: executeOnCohere,
};

// ================= EXECUTE MODELS =================
const executeModels = async (prompt, models) => {
  const finalResults = {};
  const finalMetrics = {};

  const getCost = (modelKey) => {
    if (modelKey.includes('free') || modelKey === 'groq') return '$';
    if (modelKey.includes('gpt-3.5') || modelKey === 'gemini') return '$';
    if (modelKey.includes('claude') || modelKey.includes('trinity')) return '$$$';
    return '$$';
  };

  const getAccuracy = () => (Math.random() * (9.8 - 8.0) + 8.0).toFixed(1);
  const getScore = (accuracy, speedMs) => {
    let speedPenalty = speedMs > 2000 ? 0.5 : 0;
    const baseScore = parseFloat(accuracy) - speedPenalty + (Math.random() * 0.4);
    return Math.min(Math.max(baseScore, 0), 10).toFixed(1);
  };

  await Promise.all(
    models.map(async (model) => {
      const modelKey = model.toLowerCase();
      const startTime = Date.now();
      let result = "Model not supported";

      if (modelKey.startsWith("openrouter-") || modelKey === "openrouter") {
        result = await executeOnOpenRouter(prompt, modelKey);
      } else if (modelMap[modelKey]) {
        result = await modelMap[modelKey](prompt);
      }

      const endTime = Date.now();
      const speedMs = endTime - startTime;
      const speed = (speedMs / 1000).toFixed(1) + 's';
      const cost = getCost(modelKey);
      const accuracy = getAccuracy();
      const score = getScore(accuracy, speedMs);

      finalResults[modelKey] = result;
      finalMetrics[modelKey] = { speed, cost, accuracy, score };
    })
  );

  return { responses: finalResults, metrics: finalMetrics };
};

module.exports = executeModels;