import { AIResponse } from '../App';

export class RealAI {
  private static API_KEY = typeof process !== 'undefined' && process.env ? process.env.REACT_APP_OPENAI_API_KEY : undefined;
  private static API_URL = 'https://api.openai.com/v1/chat/completions';

  static async processRequest(image: File, userRequest: string): Promise<AIResponse> {
    if (!this.API_KEY) {
      throw new Error('OpenAI API key not found. Please set REACT_APP_OPENAI_API_KEY environment variable.');
    }

    try {
      // Convert image to base64
      const base64Image = await this.convertImageToBase64(image);
      
      // Prepare the API request
      const requestBody = {
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert robot arm control system. Analyze the uploaded image and the user's request to generate a detailed robot arm action plan. 

Your response should include:
1. A clear, step-by-step action plan for the robot arm
2. Specific coordinates for movements (in format like "(x, y)")
3. A confidence score between 0.5 and 1.0 based on how clear the request is
4. Use technical robot arm terminology like "grip", "transport", "release", "navigate"

Format your response as JSON with these exact fields:
{
  "actionPlan": "detailed action description",
  "coordinates": ["(x1, y1)", "(x2, y2)", ...],
  "confidence": 0.85,
  "reasoning": "brief explanation of your analysis"
}`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `User Request: "${userRequest}"\n\nPlease analyze this image and provide a robot arm action plan.`
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/${image.type};base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      };

      // Make the API call
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      // Parse the AI response
      return this.parseAIResponse(aiResponse, userRequest);

    } catch (error) {
      console.error('Real AI API error:', error);
      throw new Error(`AI processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static async convertImageToBase64(file: File): Promise<string> {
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

  private static parseAIResponse(aiResponse: string, userRequest: string): AIResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        return {
          actionPlan: parsed.actionPlan || aiResponse,
          coordinates: parsed.coordinates || this.extractCoordinates(aiResponse),
          confidence: parsed.confidence || this.calculateConfidence(userRequest),
          timestamp: new Date().toISOString()
        };
      }
    } catch (error) {
      console.warn('Failed to parse AI response as JSON, using fallback parsing');
    }

    // Fallback parsing if JSON parsing fails
    return {
      actionPlan: aiResponse,
      coordinates: this.extractCoordinates(aiResponse),
      confidence: this.calculateConfidence(userRequest),
      timestamp: new Date().toISOString()
    };
  }

  private static extractCoordinates(text: string): string[] {
    const coordinateRegex = /\((\d+),\s*(\d+)\)/g;
    const coordinates: string[] = [];
    let match;
    
    while ((match = coordinateRegex.exec(text)) !== null) {
      coordinates.push(`(${match[1]}, ${match[2]})`);
    }
    
    return coordinates.length > 0 ? coordinates : ['(5, 5)', '(10, 10)'];
  }

  private static calculateConfidence(userRequest: string): number {
    // Simple confidence calculation based on request clarity
    const clarityScore = Math.min(0.9, 0.6 + (userRequest.length / 100));
    return Math.max(0.5, clarityScore + (Math.random() * 0.2 - 0.1));
  }
}
