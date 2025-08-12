import React from 'react';
import './TextInput.css';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

const TextInput: React.FC<TextInputProps> = ({ value, onChange, placeholder }) => {
  return (
    <div className="text-input">
      <h3>📝 Describe Your Request</h3>
      <div className="input-container">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="request-textarea"
        />
        <div className="input-footer">
          <span className="char-count">{value.length}/500</span>
          <span className="input-hint">Be specific about what you want the robot arm to do</span>
        </div>
      </div>
    </div>
  );
};

export default TextInput;
