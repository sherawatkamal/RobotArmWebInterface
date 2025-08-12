import React from 'react';
import { AIResponse } from '../App';
import './ResultsArea.css';

interface ResultsAreaProps {
  aiResponse: AIResponse | null;
  isLoading: boolean;
}

const ResultsArea: React.FC<ResultsAreaProps> = ({ aiResponse, isLoading }) => {
  if (isLoading) {
    return (
      <div className="results-area">
        <h3>🤖 AI Processing...</h3>
        <div className="loading-container">
          <div className="ai-thinking">
            <div className="thinking-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <p>Analyzing image and generating robot arm action plan...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!aiResponse) {
    return (
      <div className="results-area">
        <h3>📊 Results</h3>
        <div className="no-results">
          <div className="no-results-icon">📋</div>
          <p>Upload an image and submit a request to see the AI's action plan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-area">
      <h3>🤖 AI Action Plan</h3>
      
      <div className="results-content">
        <div className="result-card">
          <div className="result-header">
            <span className="result-icon">🎯</span>
            <h4>Action Plan</h4>
          </div>
          <p className="action-plan">{aiResponse.actionPlan}</p>
        </div>

        <div className="result-card">
          <div className="result-header">
            <span className="result-icon">📍</span>
            <h4>Coordinates</h4>
          </div>
          <div className="coordinates-list">
            {aiResponse.coordinates.map((coord, index) => (
              <span key={index} className="coordinate-tag">
                {coord}
              </span>
            ))}
          </div>
        </div>

        <div className="result-meta">
          <div className="meta-item">
            <span className="meta-label">Confidence:</span>
            <span className={`confidence-score ${aiResponse.confidence >= 0.8 ? 'high' : aiResponse.confidence >= 0.6 ? 'medium' : 'low'}`}>
              {Math.round(aiResponse.confidence * 100)}%
            </span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Generated:</span>
            <span className="timestamp">{new Date(aiResponse.timestamp).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsArea;
