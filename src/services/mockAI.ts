import { AIResponse } from '../App';

export class MockAI {
  private static actionTemplates = [
    {
      pattern: /pick.*red.*box.*shelf/i,
      action: "Move to coordinates (10, 5), grip the red box, move to (3, 8), release the box on the top shelf",
      coordinates: ["(10, 5)", "(3, 8)"]
    },
    {
      pattern: /move.*blue.*object.*left/i,
      action: "Navigate to coordinates (15, 12), secure the blue object, transport to (2, 7) on the left side",
      coordinates: ["(15, 12)", "(2, 7)"]
    },
    {
      pattern: /place.*green.*item.*center/i,
      action: "Locate green item at (8, 3), grasp securely, move to center position (12, 10), release",
      coordinates: ["(8, 3)", "(12, 10)"]
    },
    {
      pattern: /stack.*boxes/i,
      action: "Identify base box at (5, 2), stack second box at (5, 4), align third box at (5, 6) for stable structure",
      coordinates: ["(5, 2)", "(5, 4)", "(5, 6)"]
    },
    {
      pattern: /organize.*items/i,
      action: "Sort items by size: small at (1, 1), medium at (6, 1), large at (11, 1). Arrange in ascending order",
      coordinates: ["(1, 1)", "(6, 1)", "(11, 1)"]
    },
    {
      pattern: /clean.*workspace/i,
      action: "Scan workspace for objects, collect loose items to storage area (20, 15), organize tools in designated slots",
      coordinates: ["(20, 15)", "(4, 12)", "(16, 8)"]
    }
  ];

  private static generateRandomCoordinates(): string[] {
    const count = Math.floor(Math.random() * 3) + 2; // 2-4 coordinates
    const coordinates: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const x = Math.floor(Math.random() * 20) + 1;
      const y = Math.floor(Math.random() * 15) + 1;
      coordinates.push(`(${x}, ${y})`);
    }
    
    return coordinates;
  }

  private static generateActionPlan(userRequest: string): { action: string; coordinates: string[] } {
    // Try to match with templates first
    for (const template of this.actionTemplates) {
      if (template.pattern.test(userRequest)) {
        return {
          action: template.action,
          coordinates: template.coordinates
        };
      }
    }

    // Generate generic action plan based on keywords
    const keywords = userRequest.toLowerCase().split(' ');
    let action = "Analyze workspace and ";
    let coordinates = this.generateRandomCoordinates();

    if (keywords.some(word => ['pick', 'grab', 'take'].includes(word))) {
      action += `identify target object at ${coordinates[0]}, secure grip, `;
    }
    
    if (keywords.some(word => ['move', 'place', 'put'].includes(word))) {
      action += `transport to destination ${coordinates[1]}, release object`;
    } else {
      action += `perform requested operation with precision`;
    }

    return { action, coordinates };
  }

  static async processRequest(image: File, userRequest: string): Promise<AIResponse> {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    const { action, coordinates } = this.generateActionPlan(userRequest);
    
    // Generate confidence based on request clarity
    const clarityScore = Math.min(0.9, 0.6 + (userRequest.length / 100));
    const confidence = Math.max(0.5, clarityScore + (Math.random() * 0.2 - 0.1));

    return {
      actionPlan: action,
      coordinates: coordinates,
      confidence: confidence,
      timestamp: new Date().toISOString()
    };
  }
}
