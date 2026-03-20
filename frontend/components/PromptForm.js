import React, { useState } from "react";
import axios from "axios";
import ResponseCompare from "./ResponseCompare";

function PromptForm() {
  const [prompt, setPrompt] = useState("");
  const [responses, setResponses] = useState(null);

  const handleSubmit = async () => {
    const res = await axios.post("http://localhost:5000/api/prompts/execute", {
      prompt,
      models: ["openai"]
    });

    setResponses(res.data.responses);
  };

  return (
    <div>
      <textarea
        rows="4"
        cols="60"
        placeholder="Enter your prompt..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <br />
      <button onClick={handleSubmit}>Run Prompt</button>

      {responses && <ResponseCompare responses={responses} />}
    </div>
  );
}

export default PromptForm;