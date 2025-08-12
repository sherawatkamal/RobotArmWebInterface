import { AIResponse } from '../App';
import { MockAI } from './mockAI';
import { OpenAIService } from './openaiService';
import { HuggingFaceService } from './huggingFaceService';
import { isOpenAIAvailable, isHuggingFaceAvailable } from '../config/environment';

export type AIServiceType = 'mock' | 'huggingface' | 'openai';

export class AIServiceSelector {
  private static currentService: AIServiceType = 'huggingface'; // Default to free option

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
          console.warn('OpenAI failed, falling back to Hugging Face:', error);
          return await HuggingFaceService.processRequest(image, userRequest);
        }
      
      case 'huggingface':
        // Don't fall back to mock - let the error show so user knows Hugging Face failed
        return await HuggingFaceService.processRequest(image, userRequest);
      
      case 'mock':
      default:
        return await MockAI.processRequest(image, userRequest);
    }
  }

  static isOpenAIAvailable(): boolean {
    return isOpenAIAvailable();
  }

  static isHuggingFaceAvailable(): boolean {
    return isHuggingFaceAvailable();
  }

  static getAvailableServices(): AIServiceType[] {
    const services: AIServiceType[] = ['mock', 'huggingface']; // Mock and Hugging Face always available
    
    if (this.isOpenAIAvailable()) {
      services.push('openai');
    }
    
    return services;
  }
}
