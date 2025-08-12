import { AIResponse } from '../App';
import { MockAI } from './mockAI';
import { OpenAIService } from './openaiService';
import { isOpenAIAvailable } from '../config/environment';

export type AIServiceType = 'mock' | 'openai';

export class AIServiceSelector {
  private static currentService: AIServiceType = 'mock';

  static setService(service: AIServiceType) {
    this.currentService = service;
    console.log(`AI Service switched to: ${service}`);
  }

  static getCurrentService(): AIServiceType {
    return this.currentService;
  }

  static async processRequest(image: File, userRequest: string): Promise<AIResponse> {
    switch (this.currentService) {
      case 'openai':
        try {
          return await OpenAIService.processRequest(image, userRequest);
        } catch (error) {
          console.warn('OpenAI failed, falling back to mock:', error);
          return await MockAI.processRequest(image, userRequest);
        }
      
      case 'mock':
      default:
        return await MockAI.processRequest(image, userRequest);
    }
  }

  static isOpenAIAvailable(): boolean {
    return isOpenAIAvailable();
  }

  static getAvailableServices(): AIServiceType[] {
    const services: AIServiceType[] = ['mock'];
    if (this.isOpenAIAvailable()) {
      services.push('openai');
    }
    return services;
  }
}
