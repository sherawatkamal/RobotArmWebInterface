import React from 'react';
import './SubmitButton.css';

interface SubmitButtonProps {
  onClick: () => void;
  disabled: boolean;
  loading: boolean;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({ onClick, disabled, loading }) => {
  return (
    <div className="submit-button-container">
      <button
        className={`submit-button ${loading ? 'loading' : ''}`}
        onClick={onClick}
        disabled={disabled}
      >
        {loading ? (
          <>
            <div className="spinner"></div>
            <span>Processing...</span>
          </>
        ) : (
          <>
            <span className="button-icon">🚀</span>
            <span>Send to Kamal's AI</span>
          </>
        )}
      </button>
      
      {disabled && !loading && (
        <p className="button-hint">
          Please upload an image and enter a request to continue
        </p>
      )}
      
    </div>
  );
};

export default SubmitButton;
