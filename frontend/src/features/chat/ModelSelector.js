import React from 'react';
import { ChevronDown, ChevronRight, Check } from 'lucide-react';

const MODELS = [
  { key: 'gemini', name: 'Gemini', icon: '/assets/gemini-logo.png' },
  { key: 'groq', name: 'Llama 3 (Groq)', icon: '/assets/groq-logo.png' },
  { key: 'cohere', name: 'Cohere AI', icon: '/assets/cohere-logo.png' },
  { key: 'openrouter-free', name: 'OpenRouter', icon: '/assets/openrouter-logo.png', objectFit: 'contain' },
  { key: 'openrouter-gpt3.5', name: 'GPT-3.5 Turbo', icon: '/assets/openrouter-logo.png', objectFit: 'contain' },
  { key: 'openrouter-nemotron', name: 'Nemotron 30b', icon: '/assets/openrouter-logo.png', objectFit: 'contain' },
  { key: 'openrouter-trinity', name: 'Trinity Mini', icon: '/assets/openrouter-logo.png', objectFit: 'contain' },
  { key: 'openrouter-claude3', name: 'Claude 3 Haiku', icon: '/assets/openrouter-logo.png', objectFit: 'contain' },
];

const ModelSelector = ({ 
  selectedModels, 
  onModelSelect, 
  isOpenRouterExpanded, 
  setIsOpenRouterExpanded 
}) => {
  return (
    <div className="sidebar-section" style={{ padding: '0 16px 16px' }}>
      <div
        className="sidebar-section-title"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        onClick={() => setIsOpenRouterExpanded(!isOpenRouterExpanded)}
      >
        Model Selector
        {isOpenRouterExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </div>

      {isOpenRouterExpanded && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '8px' }}>
          {MODELS.map(model => (
            <div 
              key={model.key}
              className={`model-sidebar-item ${selectedModels.includes(model.key) ? 'active' : ''}`} 
              onClick={() => onModelSelect(model.key)} 
              style={{ display: 'flex', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img 
                  src={model.icon} 
                  className="sidebar-model-icon" 
                  alt={model.name} 
                  style={{ 
                    width: 14, 
                    height: 14, 
                    borderRadius: '4px', 
                    objectFit: model.objectFit || 'cover' 
                  }} 
                /> 
                {model.name}
              </div>
              {selectedModels.includes(model.key) && <Check size={14} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModelSelector;
