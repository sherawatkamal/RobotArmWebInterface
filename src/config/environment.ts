// Environment configuration for the application
export const config = {
  // OpenAI API Configuration
  openai: {
    apiKey: process.env.REACT_APP_OPENAI_API_KEY || '',
    apiUrl: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
  },
  
  // Hugging Face Configuration (Free Tier)
  huggingface: {
    apiKey: process.env.REACT_APP_HUGGINGFACE_API_KEY || '',
    apiUrl: 'https://api-inference.huggingface.co/models/llava-hf/llava-1.5-7b-hf',
    model: 'LLaVA-1.5-7B',
  },
  
  // Feature flags
  features: {
    openaiEnabled: !!process.env.REACT_APP_OPENAI_API_KEY,
    huggingfaceEnabled: true, // Always enabled (free tier)
    mockEnabled: true, // Always enabled as fallback
  },
  
  // App configuration
  app: {
    name: 'AI Robot Arm Interface',
    version: '1.0.0',
  }
};

// Helper function to check if OpenAI is available
export const isOpenAIAvailable = (): boolean => {
  return config.features.openaiEnabled;
};

// Helper function to check if Hugging Face is available
export const isHuggingFaceAvailable = (): boolean => {
  return config.features.huggingfaceEnabled;
};

// Helper function to get OpenAI API key
export const getOpenAIKey = (): string => {
  return config.openai.apiKey;
};

// Helper function to get Hugging Face API key
export const getHuggingFaceKey = (): string => {
  return config.huggingface.apiKey;
};
