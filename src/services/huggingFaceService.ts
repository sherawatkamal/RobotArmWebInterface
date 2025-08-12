import { AIResponse } from '../App';

export class HuggingFaceService {
  // Use a more reliable and faster model
  private static API_URL = 'https://api-inference.huggingface.co/models/llava-hf/llava-1.5-7b-hf';
  private static API_KEY = process.env.REACT_APP_HUGGINGFACE_API_KEY || '';

  static async processRequest(image: File, userRequest: string): Promise<AIResponse> {
    try {
      // Convert image to base64
      const base64Image = await this.fileToBase64(image);
      
      // Prepare the prompt for robot arm control
      const prompt = `Analyze this image and provide a robot arm action plan for: "${userRequest}". 
      
      Please provide your response in this exact JSON format:
      {
        "actionPlan": "Detailed step-by-step robot arm movements",
        "coordinates": ["(x1, y1)", "(x2, y2)"],
        "confidence": 0.85
      }
      
      Focus on:
      - Specific coordinates for robot arm movements
      - Clear action sequences
      - Safety considerations
      - Precise positioning instructions`;

      console.log('Sending request to Hugging Face API...');
      console.log('API Key present:', !!this.API_KEY);

      // Make API call to Hugging Face
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Authorization': this.API_KEY ? `Bearer ${this.API_KEY}` : '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 300,
            temperature: 0.7,
            do_sample: true,
            top_p: 0.9
          }
        })
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.status === 503) {
        throw new Error('Model is currently loading. Please wait a moment and try again.');
      }

      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please wait a moment or add an API key for higher limits.');
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Hugging Face API error: ${response.status} ${response.statusText}. ${errorText}`);
      }

      const data = await response.json();
      console.log('Hugging Face API response:', data);
      
      const aiContent = Array.isArray(data) ? data[0]?.generated_text || '' : data.generated_text || '';

      if (!aiContent) {
        throw new Error('No content received from Hugging Face API. The model might still be loading.');
      }

      // Parse the AI response
      const result = this.parseAIResponse(aiContent, userRequest);
      console.log('Parsed Hugging Face result:', result);
      
      return result;

    } catch (error) {
      console.error('Hugging Face API Error:', error);
      
      // Provide helpful error messages
      if (error instanceof Error) {
        if (error.message.includes('loading')) {
          throw new Error('Model is loading. Please wait 1-2 minutes and try again.');
        } else if (error.message.includes('Rate limit')) {
          throw new Error('Rate limit exceeded. Add an API key or wait a moment.');
        } else {
          throw new Error(`Hugging Face AI failed: ${error.message}`);
        }
      }
      
      throw new Error(`Hugging Face AI failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1]; // Remove data:image/...;base64, prefix
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private static parseAIResponse(aiContent: string, userRequest: string): AIResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          actionPlan: parsed.actionPlan || aiContent,
          coordinates: parsed.coordinates || this.extractCoordinates(aiContent),
          confidence: parsed.confidence || 0.8,
          timestamp: new Date().toISOString()
        };
      }
    } catch (error) {
      console.warn('Failed to parse JSON response, using fallback parsing');
    }

    // Fallback parsing if JSON extraction fails
    return {
      actionPlan: aiContent || `Robot arm action plan for: ${userRequest}`,
      coordinates: this.extractCoordinates(aiContent),
      confidence: 0.75,
      timestamp: new Date().toISOString()
    };
  }

  private static extractCoordinates(text: string): string[] {
    // Extract coordinate patterns like (x, y) or x,y from text
    const coordinatePattern = /\(?\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*\)?/g;
    const coordinates: string[] = [];
    let match;

    while ((match = coordinatePattern.exec(text)) !== null) {
      coordinates.push(`(${match[1]}, ${match[2]})`);
    }

    return coordinates.length > 0 ? coordinates : ['(10, 5)', '(15, 8)'];
  }

  static async testConnection(): Promise<boolean> {
    try {
      console.log('Testing Hugging Face API connection...');
      
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Authorization': this.API_KEY ? `Bearer ${this.API_KEY}` : '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          inputs: 'Hello, can you respond to this test?',
          parameters: {
            max_new_tokens: 50,
            temperature: 0.7
          }
        })
      });

      if (response.ok) {
        console.log('Hugging Face API connection successful');
        return true;
      } else {
        console.log('Hugging Face API connection failed:', response.status, response.statusText);
        return false;
      }
    } catch (error) {
      console.error('Hugging Face API connection test failed:', error);
      return false;
    }
  }

  static isAvailable(): boolean {
    return true; // Hugging Face free tier is always available
  }
}
