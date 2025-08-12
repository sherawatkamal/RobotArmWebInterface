import React from 'react';
import { AIServiceSelector as AISelector, AIServiceType } from '../services/aiServiceSelector';
import './AIServiceSelector.css';

interface AIServiceSelectorProps {
  onServiceChange: (service: AIServiceType) => void;
  currentService: AIServiceType;
}

const AIServiceSelector: React.FC<AIServiceSelectorProps> = ({ onServiceChange, currentService }) => {
  const serviceInfo = AISelector.getServiceInfo();

  const handleServiceChange = (service: AIServiceType) => {
    AISelector.setService(service);
    onServiceChange(service);
  };

  return (
    <div className="ai-service-selector">
      <h3>🤖 AI Service Selection</h3>
      
      <div className="service-options">
        <div className="service-option">
          <input
            type="radio"
            id="mock-ai"
            name="ai-service"
            value="mock"
            checked={currentService === 'mock'}
            onChange={() => handleServiceChange('mock')}
          />
          <label htmlFor="mock-ai" className="service-label">
            <div className="service-icon">🎭</div>
            <div className="service-info">
              <span className="service-name">Mock AI</span>
              <span className="service-description">Demo responses for testing</span>
            </div>
          </label>
        </div>

        <div className="service-option">
          <input
            type="radio"
            id="real-ai"
            name="ai-service"
            value="real"
            checked={currentService === 'real'}
            onChange={() => handleServiceChange('real')}
            disabled={!serviceInfo.realAvailable}
          />
          <label htmlFor="real-ai" className={`service-label ${!serviceInfo.realAvailable ? 'disabled' : ''}`}>
            <div className="service-icon">🧠</div>
            <div className="service-info">
              <span className="service-name">Real AI (GPT-4o)</span>
              <span className="service-description">
                {serviceInfo.realAvailable 
                  ? 'Actual AI analysis with OpenAI' 
                  : 'API key not configured'
                }
              </span>
            </div>
          </label>
        </div>
      </div>

      {!serviceInfo.realAvailable && (
        <div className="api-key-notice">
          <p>🔑 To use Real AI, set your OpenAI API key:</p>
          <code>REACT_APP_OPENAI_API_KEY=your_api_key_here</code>
          <p className="notice-text">
            Create a .env file in your project root with the above line
          </p>
        </div>
      )}

      <div className="current-service-indicator">
        <span className="indicator-label">Current Service:</span>
        <span className={`indicator-value ${currentService}`}>
          {currentService === 'mock' ? '🎭 Mock AI' : '🧠 Real AI (GPT-4o)'}
        </span>
      </div>
    </div>
  );
};

export default AIServiceSelector;
