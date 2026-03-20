import React, { useEffect, useState } from "react";
import axios from "axios";

function History() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/prompts/history")
      .then((res) => setHistory(res.data));
  }, []);

  return (
    <div style={{ marginTop: "40px" }}>
      <h2>Execution History</h2>
      {history.map((item) => (
        <div key={item._id} style={{ borderBottom: "1px solid #ccc" }}>
          <p><strong>Prompt:</strong> {item.prompt}</p>
          <p><strong>Models:</strong> {item.modelsUsed.join(", ")}</p>
        </div>
      ))}
    </div>
  );
}

export default History;