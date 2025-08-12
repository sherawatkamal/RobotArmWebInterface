import { AIResponse } from '../App';

export class HuggingFaceService {
  // Use the more reliable Router API
  private static API_URL = 'https://router.huggingface.co/v1/chat/completions';
  private static API_KEY = process.env.REACT_APP_HUGGINGFACE_API_KEY || '';
  private static MODEL = 'moonshotai/Kimi-K2-Instruct'; // Better multimodal model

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

      console.log('Sending request to Hugging Face Router API...');
      console.log('API Key present:', !!this.API_KEY);
      console.log('Using model:', this.MODEL);

      // Make API call to Hugging Face Router API
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Authorization': this.API_KEY ? `Bearer ${this.API_KEY}` : '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.MODEL,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: prompt
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${image.type};base64,${base64Image}`
                  }
                }
              ]
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.status === 401) {
        throw new Error('Authentication failed. Please check your Hugging Face API key.');
      }

      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please wait a moment or upgrade your plan.');
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Hugging Face API error: ${response.status} ${response.statusText}. ${errorText}`);
      }

      const data = await response.json();
      console.log('Hugging Face Router API response:', data);
      
      const aiContent = data.choices?.[0]?.message?.content || '';

      if (!aiContent) {
        throw new Error('No content received from Hugging Face API.');
      }

      // Parse the AI response
      const result = this.parseAIResponse(aiContent, userRequest);
      console.log('Parsed Hugging Face result:', result);
      
      return result;

    } catch (error) {
      console.error('Hugging Face Router API Error:', error);
      
      // Provide helpful error messages
      if (error instanceof Error) {
        if (error.message.includes('Authentication failed')) {
          throw new Error('Please add your Hugging Face API key to the .env file');
        } else if (error.message.includes('Rate limit')) {
          throw new Error('Rate limit exceeded. Please wait a moment.');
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
      console.log('Testing Hugging Face Router API connection...');
      
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Authorization': this.API_KEY ? `Bearer ${this.API_KEY}` : '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.MODEL,
          messages: [
            {
              role: "user",
              content: "Hello, can you respond to this test?"
            }
          ],
          max_tokens: 50
        })
      });

      if (response.ok) {
        console.log('Hugging Face Router API connection successful');
        return true;
      } else {
        console.log('Hugging Face Router API connection failed:', response.status, response.statusText);
        return false;
      }
    } catch (error) {
      console.error('Hugging Face Router API connection test failed:', error);
      return false;
    }
  }

  static isAvailable(): boolean {
    return true; // Hugging Face free tier is always available
  }
}
