// Environment configuration for the application
export const config = {
  // OpenAI API Configuration
  openai: {
    apiKey: process.env.REACT_APP_OPENAI_API_KEY || '',
    apiUrl: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
  },
  
  // Feature flags
  features: {
    openaiEnabled: !!process.env.REACT_APP_OPENAI_API_KEY,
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

// Helper function to get OpenAI API key
export const getOpenAIKey = (): string => {
  return config.openai.apiKey;
};
