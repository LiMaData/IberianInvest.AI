
import { A2AAgent, AgentCard } from "@/lib/a2a/framework";
import { Schema, Type } from "@google/genai";

export class DesignAgent extends A2AAgent {
    getCard(): AgentCard {
        return {
            name: "Interior Design Studio",
            version: "0.3.0",
            description: "Generates interior design concepts tailored to specific demographics.",
            capabilities: ["design_concept", "palette_generation"],
            inputs: {
                city: "string",
                district: "string",
                propertyType: "string",
                targetDemographic: "string"
            },
            outputs: {
                styleName: "string",
                visualDescription: "string",
                colorPalette: "string[]"
            }
        };
    }

    async processTask(payload: any): Promise<any> {
        const { city, district, propertyType, targetDemographic } = payload;

        const responseSchema: Schema = {
            type: Type.OBJECT,
            properties: {
                styleName: { type: Type.STRING },
                colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
                materials: { type: Type.ARRAY, items: { type: Type.STRING } },
                lightingTips: { type: Type.STRING },
                furnitureStyle: { type: Type.STRING },
                visualDescription: { type: Type.STRING }
            },
            required: ["styleName", "colorPalette", "visualDescription"]
        };

        const prompt = `
      Create a winning interior design concept for a ${propertyType} in ${district}, ${city}.
      Target Demographic: ${targetDemographic}.
      The goal is to maximize sale value or rental appeal.
    `;

        const result = await this.client.models.generateContent({
            model: this.modelId,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        return JSON.parse(result.text || "{}");
    }
}
