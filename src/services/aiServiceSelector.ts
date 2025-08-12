import { AIResponse } from '../App';
import { MockAI } from './mockAI';
import { RealAI } from './realAI';

export type AIServiceType = 'mock' | 'real';

export interface AIService {
  processRequest(image: File, userRequest: string): Promise<AIResponse>;
}

export class AIServiceManager {
  private static currentService: AIServiceType = 'mock';

  static setService(serviceType: AIServiceType) {
    this.currentService = serviceType;
    console.log(`AI Service switched to: ${serviceType}`);
  }

  static getCurrentService(): AIServiceType {
    return this.currentService;
  }

  static async processRequest(image: File, userRequest: string): Promise<AIResponse> {
    try {
      if (this.currentService === 'real') {
        return await RealAI.processRequest(image, userRequest);
      } else {
        return await MockAI.processRequest(image, userRequest);
      }
    } catch (error) {
      console.error(`${this.currentService} AI service failed, falling back to Mock AI:`, error);
      
      // Fallback to Mock AI if Real AI fails
      if (this.currentService === 'real') {
        console.log('Falling back to Mock AI service');
        return await MockAI.processRequest(image, userRequest);
      }
      
      throw error;
    }
  }

  static isRealAIAvailable(): boolean {
    return !!(typeof process !== 'undefined' && process.env && process.env.REACT_APP_OPENAI_API_KEY);
  }

  static getServiceInfo() {
    return {
      current: this.currentService,
      realAvailable: this.isRealAIAvailable(),
      mockAvailable: true
    };
  }
}
