import React from 'react';

const ModelSelector = ({ selectedModels, onChange }) => {
  const models = [
    { id: 'gemini', label: 'Gemini 2.5', icon: '✨' },
    { id: 'groq', label: 'Llama 3 (Groq)', icon: '⚡' },
    { id: 'openrouter/free', label: 'OpenRouter Free', icon: '🧠' },
  { id: 'gpt-3.5', label: 'GPT-3.5', icon: '🤖' },
  { id: 'nemotron', label: 'Nemotron', icon: '🚀' },
  { id: 'trinity', label: 'Trinity Mini', icon: '⚙️' }
  ];

  const toggleModel = (id) => {
    if (selectedModels.includes(id)) {
      if (selectedModels.length > 1) {
        onChange(selectedModels.filter(m => m !== id));
      }
    } else {
      onChange([...selectedModels, id]);
    }
  };

  return (
    <div className="model-selector">
      {models.map(model => (
        <button
          key={model.id}
          className={`model-btn ${selectedModels.includes(model.id) ? 'active' : ''}`}
          onClick={() => toggleModel(model.id)}
          title={`Toggle ${model.label}`}
        >
          {model.icon} {model.label}
        </button>
      ))}
    </div>
  );
};

export default ModelSelector;
