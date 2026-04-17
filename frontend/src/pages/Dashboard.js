import React from 'react';
import { Sparkles, Zap, Brain, Cpu, Bot } from 'lucide-react';

const Dashboard = ({ onHintClick }) => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome to the Multi-Model AI Platform!</h1>
        <p>Explore powerful AI models - speed, reasoning, and creativity in one place.</p>
      </div>
      
      <div className="model-cards-grid">

        {/* GEMINI */}
        <div 
          className="model-dashboard-card" 
          onClick={() => onHintClick("Summarize text quickly.", "gemini")}
        >
          <div className="card-header">
            <Sparkles size={20} color="#10a37f" />
            <h3>Gemini 2.5</h3>
            <span className="badge">Fast</span>
          </div>
          <div className="card-image-placeholder gradient-gemini"></div>
          <div className="card-content">
            <p>Fast and efficient for general tasks.</p>
            <ul>
              <li>Summarization</li>
              <li>General Q&A</li>
            </ul>
          </div>
        </div>

        {/* GROQ */}
        <div 
          className="model-dashboard-card" 
          onClick={() => onHintClick("Explain exploratory capabilities.", "groq")}
        >
          <div className="card-header">
            <Zap size={20} color="#f55036" />
            <h3>Llama 3 (Groq)</h3>
            <span className="badge">Accurate</span>
          </div>
          <div className="card-image-placeholder gradient-llama"></div>
          <div className="card-content">
            <p>Blazing fast inference for reasoning tasks.</p>
            <ul>
              <li>Real-time chat</li>
              <li>Exploration</li>
            </ul>
          </div>
        </div>

        {/* OPENROUTER FREE */}
        <div 
          className="model-dashboard-card" 
          onClick={() => onHintClick("Explain OS scheduling in simple terms.", "openrouter/free")}
        >
          <div className="card-header">
            <Cpu size={20} color="#22c55e" />
            <h3>OpenRouter Free</h3>
            <span className="badge">Free</span>
          </div>
          <div className="card-image-placeholder gradient-openrouter"></div>
          <div className="card-content">
            <p>Access multiple free AI models through OpenRouter.</p>
            <ul>
              <li>Free usage</li>
              <li>Multiple models</li>
            </ul>
          </div>
        </div>

        {/* GPT-3.5 */}
        <div 
          className="model-dashboard-card" 
          onClick={() => onHintClick("Explain JavaScript closures.", "gpt-3.5")}
        >
          <div className="card-header">
            <Bot size={20} color="#3b82f6" />
            <h3>GPT-3.5</h3>
            <span className="badge">Stable</span>
          </div>
          <div className="card-image-placeholder gradient-gpt"></div>
          <div className="card-content">
            <p>Reliable and widely used model for coding and explanations.</p>
            <ul>
              <li>Code help</li>
              <li>Concept explanations</li>
            </ul>
          </div>
        </div>

        {/* NEMOTRON */}
        <div 
          className="model-dashboard-card" 
          onClick={() => onHintClick("Explain AI in simple terms.", "nemotron")}
        >
          <div className="card-header">
            <Brain size={20} color="#f59e0b" />
            <h3>Nemotron</h3>
            <span className="badge">Free</span>
          </div>
          <div className="card-image-placeholder gradient-nemotron"></div>
          <div className="card-content">
            <p>NVIDIA-powered model for reasoning and logic tasks.</p>
            <ul>
              <li>AI explanations</li>
              <li>Reasoning</li>
            </ul>
          </div>
        </div>

        {/* TRINITY */}
        <div 
          className="model-dashboard-card" 
          onClick={() => onHintClick("Write a short story.", "trinity")}
        >
          <div className="card-header">
            <Sparkles size={20} color="#a855f7" />
            <h3>Trinity Mini</h3>
            <span className="badge">Fast</span>
          </div>
          <div className="card-image-placeholder gradient-trinity"></div>
          <div className="card-content">
            <p>Lightweight and fast model for creative tasks.</p>
            <ul>
              <li>Story writing</li>
              <li>Creative content</li>
            </ul>
          </div>
        </div>

        {/* PREMIUM */}
        <div 
          className="model-dashboard-card premium-restricted" 
          onClick={() => onHintClick("Write a python script to test reasoning.")}
        >
          <div className="card-header">
            <Brain size={20} color="#8a2be2" />
            <h3>Claude 3 (Pro)</h3>
            <span className="badge premium">Premium</span>
          </div>
          <div className="card-image-placeholder gradient-claude"></div>
          <div className="card-content">
            <p>Advanced reasoning and coding (premium only).</p>
            <ul>
              <li>Complex problems</li>
              <li>Deep reasoning</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;