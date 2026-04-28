import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const EvaluationTable = ({ metrics, getModelDisplayName, onEvaluate, messageId }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  
  if (!metrics || Object.keys(metrics).length === 0) return null;

  const firstModel = Object.keys(metrics)[0];
  const hasEvaluation = metrics[firstModel]?.accuracy !== undefined;

  const handleGenerateClick = async (e) => {
    e.preventDefault();
    if (isEvaluating) return;
    
    setIsEvaluating(true);
    try {
      await onEvaluate(messageId);
      setIsExpanded(true);
    } catch (err) {
      console.error("Evaluation failed", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="evaluation-table-section" style={{ marginTop: '32px' }}>
      {!hasEvaluation ? (
        <button
          onClick={handleGenerateClick}
          disabled={isEvaluating}
          className="generate-eval-btn"
          style={{
            background: 'var(--accent-color)',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 20px',
            color: 'white',
            cursor: isEvaluating ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            outline: 'none',
            opacity: isEvaluating ? 0.7 : 1,
            transition: 'all 0.2s ease',
          }}
        >
          <span style={{ fontSize: '16px' }}>✨</span> 
          {isEvaluating ? 'Evaluating Responses...' : 'Generate Evaluation'}
        </button>
      ) : (
        <button
          onClick={(e) => {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }}
          className="toggle-eval-btn"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '10px 16px',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            fontSize: '15px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            outline: 'none',
            transition: 'all 0.2s ease',
            marginBottom: isExpanded ? '16px' : '0'
          }}
        >
          <span style={{ fontSize: '18px' }}>📊</span> {isExpanded ? 'Hide' : 'Show'} Evaluation Table
          {isExpanded ? <ChevronUp size={16} style={{ marginLeft: '4px' }} /> : <ChevronDown size={16} style={{ marginLeft: '4px' }} />}
        </button>
      )}

      {hasEvaluation && isExpanded && (
        <div className="evaluation-table-container" style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-color)', width: '100%', overflowX: 'auto', animation: 'fadeIn 0.3s ease' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px', color: 'var(--text-primary)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Model</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Accuracy</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Speed</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Score</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(metrics).map(([modelKey, metricsObj]) => (
                <tr key={modelKey} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '16px', fontWeight: 500 }}>{getModelDisplayName(modelKey)}</td>
                  <td style={{ padding: '16px' }}>{metricsObj.accuracy}</td>
                  <td style={{ padding: '16px' }}>{metricsObj.speed}</td>
                  <td style={{ padding: '16px', fontWeight: 600, color: 'var(--accent-color)' }}>{metricsObj.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EvaluationTable;
