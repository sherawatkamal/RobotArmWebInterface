import { AIResponse } from '../App';
import { config, getOpenAIKey } from '../config/environment';

export class OpenAIService {
  private static API_KEY = getOpenAIKey();
  private static API_URL = config.openai.apiUrl;

  static async processRequest(image: File, userRequest: string): Promise<AIResponse> {
    if (!this.API_KEY) {
      throw new Error('OpenAI API key not found. Please set REACT_APP_OPENAI_API_KEY environment variable.');
    }

    try {
      // Convert image to base64
      const base64Image = await this.fileToBase64(image);
      
      // Prepare the request payload
      const payload = {
        model: config.openai.model,
        messages: [
          {
            role: "system",
            content: "You are a robot arm control AI. Analyze the uploaded image and the user's request. Provide a detailed action plan for the robot arm including specific coordinates, movements, and actions. Format your response as JSON with actionPlan (string), coordinates (array of coordinate strings), and confidence (number 0-1)."
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `User Request: ${userRequest}\n\nPlease analyze this image and provide a robot arm action plan.`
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
        max_tokens: 1000,
        temperature: 0.7
      };

      // Make API call to OpenAI
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const aiContent = data.choices[0]?.message?.content || '';

      // Parse the AI response
      return this.parseAIResponse(aiContent, userRequest);

    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error(`Failed to process request: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
          confidence: parsed.confidence || 0.85,
          timestamp: new Date().toISOString()
        };
      }
    } catch (error) {
      console.warn('Failed to parse JSON response, using fallback parsing');
    }

    // Fallback parsing if JSON extraction fails
    return {
      actionPlan: aiContent,
      coordinates: this.extractCoordinates(aiContent),
      confidence: 0.8,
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
}
