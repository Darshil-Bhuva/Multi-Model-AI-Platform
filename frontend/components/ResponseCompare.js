import React from "react";

function ResponseCompare({ responses }) {
  return (
    <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
      {Object.keys(responses).map((model) => (
        <div
          key={model}
          style={{
            border: "1px solid gray",
            padding: "10px",
            width: "300px"
          }}
        >
          <h3>{model}</h3>
          <p>{responses[model]}</p>
        </div>
      ))}
    </div>
  );
}

export default ResponseCompare;
