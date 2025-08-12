import React, { useState } from 'react';
import './App.css';
import ImageUpload from './components/ImageUpload';
import TextInput from './components/TextInput';
import SubmitButton from './components/SubmitButton';
import ResultsArea from './components/ResultsArea';
import AIServiceSelector from './components/AIServiceSelector';
import { AIServiceSelector as AISelector, AIServiceType } from './services/aiServiceSelector';

export interface AIResponse {
  actionPlan: string;
  coordinates: string[];
  confidence: number;
  timestamp: string;
}

function App() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [userRequest, setUserRequest] = useState('');
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentAIService, setCurrentAIService] = useState<AIServiceType>('mock');

  const handleImageUpload = (file: File) => {
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!selectedImage || !userRequest.trim()) {
      alert('Please upload an image and enter a request');
      return;
    }

    setIsLoading(true);
    
    try {
      // Use the selected AI service
      const response = await AISelector.processRequest(selectedImage, userRequest);
      setAiResponse(response);
    } catch (error) {
      console.error('Error processing request:', error);
      alert(`Error processing request: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleServiceChange = (service: AIServiceType) => {
    setCurrentAIService(service);
    // Clear previous response when switching services
    setAiResponse(null);
  };

  const isSubmitDisabled = !selectedImage || !userRequest.trim() || isLoading;

  return (
    <div className="App">
      <header className="App-header">
        <div className="personal-branding">
          <div className="avatar-section">
            <div className="avatar">K</div>
            <div className="personal-info">
              <h1>🤖 Kamal's AI Robot Arm Interface</h1>
              <p className="tagline">Personal Multimodal AI Project</p>
              <p className="description">Upload an image and describe what you want the robot arm to do</p>
            </div>
          </div>
          <div className="project-badge">
            <span className="badge-text">Personal Project</span>
          </div>
        </div>
      </header>
      
      <main className="App-main">
        <div className="input-section">
          <AIServiceSelector 
            currentService={currentAIService}
            onServiceChange={handleServiceChange}
          />
          
          <ImageUpload 
            onImageUpload={handleImageUpload}
            imagePreview={imagePreview}
          />
          
          <TextInput 
            value={userRequest}
            onChange={setUserRequest}
            placeholder="e.g., Pick up the red box and place it on the top shelf"
          />
          
          <SubmitButton 
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            loading={isLoading}
          />
        </div>
        
        <ResultsArea 
          aiResponse={aiResponse}
          isLoading={isLoading}
          aiService={currentAIService}
        />
      </main>
      
      <footer className="App-footer">
        <p>© 2024 Kamal - Personal AI Project Portfolio</p>
        <p>Built with React, TypeScript & Modern Web Technologies</p>
      </footer>
    </div>
  );
}

export default App;
