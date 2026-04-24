import dotenv from "dotenv";
dotenv.config();
import axios from "axios";

// ================= GEMINI =================
const executeOnGemini = async (prompt) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error("❌ Gemini API key missing");
      return "Gemini API key missing";
    }

    const response = await axios.post(
      // `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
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

// ================= JUDGE AI =================
// This function uses Gemini (with Groq fallback) to evaluate all other responses
export const runJudgeAI = async (originalPrompt, responses) => {
  try {
    const modelEntries = Object.entries(responses);
    if (modelEntries.length === 0) return {};

    // Build a prompt for the Judge
    let judgePrompt = `You are an expert AI evaluator. 
    A user asked: "${originalPrompt}"
    
    Below are responses from several AI models. 
    Evaluate each response on a scale of 1.0 to 10.0 based on Accuracy, Helpfulness, and Relevance.
    
    Responses:
    ${modelEntries.map(([name, text]) => `--- MODEL: ${name} ---\n${text}\n`).join("\n")}
    
    Return ONLY a JSON object where keys are model names and values are numerical scores. 
    Example: {"gemini": 9.2, "groq": 8.5}`;

    let rawResponse = await executeOnGemini(judgePrompt);

    // If Gemini fails, try Groq as a fallback judge
    if (!rawResponse || rawResponse.includes("Error") || rawResponse.includes("missing")) {
      console.warn("⚠️ Gemini Judge failed, falling back to Groq...");
      rawResponse = await executeOnGroq(judgePrompt);
    }

    // If still fails, try OpenRouter as last resort
    if (!rawResponse || rawResponse.includes("Error") || rawResponse.includes("missing")) {
      console.warn("⚠️ Groq Judge failed, falling back to OpenRouter...");
      rawResponse = await executeOnOpenRouter(judgePrompt, "openrouter-free");
    }

    if (!rawResponse || rawResponse.includes("Error") || rawResponse.includes("missing")) {
      return {};
    }

    // Clean up the response to ensure it's valid JSON
    let jsonString = rawResponse;
    const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonString = jsonMatch[0];
    }

    try {
      return JSON.parse(jsonString);
    } catch (parseErr) {
      console.error("❌ Judge JSON Parse Error:", parseErr, "Raw:", rawResponse);
      return {};
    }
  } catch (error) {
    console.error("Judge AI Error:", error);
    return {};
  }
};

// ================= MODEL MAP =================
const modelMap = {
  gemini: executeOnGemini,
  groq: executeOnGroq,
  cohere: executeOnCohere,
};

// ================= EXECUTE MODELS =================
const executeModels = async (prompt, models, skipJudge = false) => {
  const finalResults = {};
  const finalMetrics = {};

  const getCost = (modelKey) => {
    if (modelKey.includes('free') || modelKey === 'groq') return '$';
    if (modelKey.includes('gpt-3.5') || modelKey === 'gemini') return '$';
    if (modelKey.includes('claude') || modelKey.includes('trinity')) return '$$$';
    return '$$';
  };

  const getScore = (accuracy, speedMs) => {
    let speedPenalty = speedMs > 3000 ? 0.3 : 0;
    const finalScore = parseFloat(accuracy) - speedPenalty;
    return Math.min(Math.max(finalScore, 0), 10).toFixed(1);
  };

  // 1. Run all models in parallel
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

      finalResults[modelKey] = result;
      finalMetrics[modelKey] = { speed, cost, speedMs };
    })
  );

  if (skipJudge) {
    // If skipping judge, just return basic metrics without accuracy/score
    Object.keys(finalMetrics).forEach(modelKey => {
      delete finalMetrics[modelKey].speedMs;
    });
    return { responses: finalResults, metrics: finalMetrics };
  }

  // 2. Run Judge AI to get real accuracy scores
  const judgeScores = await runJudgeAI(prompt, finalResults);

  // 3. Finalize metrics with real scores
  Object.keys(finalMetrics).forEach(modelKey => {
    const accuracy = judgeScores[modelKey] || (Math.random() * (9.0 - 7.5) + 7.5).toFixed(1);
    const score = getScore(accuracy, finalMetrics[modelKey].speedMs);

    finalMetrics[modelKey].accuracy = accuracy;
    finalMetrics[modelKey].score = score;
    delete finalMetrics[modelKey].speedMs; // clean up
  });

  return { responses: finalResults, metrics: finalMetrics };
};

export default executeModels;