import React, { useState } from 'react';
import './App.css';
import ImageUpload from './components/ImageUpload';
import TextInput from './components/TextInput';
import SubmitButton from './components/SubmitButton';
import ResultsArea from './components/ResultsArea';
import { AIServiceSelector, AIServiceType } from './services/aiServiceSelector';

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
  const [currentService, setCurrentService] = useState<AIServiceType>('huggingface');

  const handleImageUpload = (file: File) => {
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleServiceChange = (service: AIServiceType) => {
    setCurrentService(service);
    AIServiceSelector.setService(service);
  };

  const handleSubmit = async () => {
    if (!selectedImage || !userRequest.trim()) {
      alert('Please upload an image and enter a request');
      return;
    }

    setIsLoading(true);
    
    try {
      // Use the selected AI service (mock, huggingface, or openai)
      const response = await AIServiceSelector.processRequest(selectedImage, userRequest);
      setAiResponse(response);
    } catch (error) {
      console.error('Error processing request:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (currentService === 'huggingface') {
        alert(`Hugging Face AI failed: ${errorMessage}\n\nThis might be due to:\n- API rate limits (free tier)\n- Model loading time\n- Network issues\n\nTry switching to Mock AI for instant responses.`);
      } else {
        alert(`Error processing request: ${errorMessage}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isSubmitDisabled = !selectedImage || !userRequest.trim() || isLoading;
  const availableServices = AIServiceSelector.getAvailableServices();

  const getServiceDisplayName = (service: AIServiceType): string => {
    switch (service) {
      case 'mock': return '🤖 Mock AI (Free)';
      case 'huggingface': return '🚀 Hugging Face LLaVA (Free)';
      case 'openai': return '💎 OpenAI GPT-4o (Paid)';
      default: return service;
    }
  };

  const getServiceInfo = (service: AIServiceType): string => {
    switch (service) {
      case 'mock': return 'Instant mock responses';
      case 'huggingface': return 'Free real AI analysis';
      case 'openai': return 'Premium AI service';
      default: return '';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <div className="personal-branding">
          <div className="avatar-section">
            <div className="avatar">K</div>
            <div className="personal-info">
              <h1>🤖 AI Robot Arm Interface</h1>
              <p className="tagline">Personal Multimodal AI Project</p>
              <p className="description">Upload an image and describe what you want the robot arm to do</p>
            </div>
          </div>
          <div className="project-badge">
            <span className="badge-text">Project Assignment</span>
          </div>
        </div>
        
        {/* AI Service Selector */}
        <div className="service-selector">
          <label>AI Service: </label>
          <select 
            value={currentService} 
            onChange={(e) => handleServiceChange(e.target.value as AIServiceType)}
            className="service-dropdown"
          >
            {availableServices.map(service => (
              <option key={service} value={service}>
                {getServiceDisplayName(service)}
              </option>
            ))}
          </select>
          <span className={`service-info ${currentService === 'openai' ? 'paid' : 'free'}`}>
            {getServiceInfo(currentService)}
          </span>
        </div>
      </header>
      
      <main className="App-main">
        <div className="input-section">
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
        />
      </main>
      
      <footer className="App-footer">
        <p>Built with React, TypeScript & Modern Web Technologies</p>
      </footer>
    </div>
  );
}

export default App;
