
import { A2AAgent, AgentCard } from "@/lib/a2a/framework";
import { Schema, Type } from "@google/genai";
import { ineClient } from "@/lib/data/ine-client";

export class RenovationAgent extends A2AAgent {
    getCard(): AgentCard {
        return {
            name: "Renovation ROI Estimator",
            version: "0.3.0",
            description: "Calculates renovation costs and ROI using real market data from INE.",
            capabilities: ["cost_estimation", "roi_calculation", "flip_analysis", "real_data_integration"],
            inputs: {
                city: "string",
                district: "string",
                sizeSqm: "number",
                condition: "string (Turnkey|Minor Updates|Major Renovation|Shell)",
                purchasePrice: "number",
                userBudget: "number (optional)"
            },
            outputs: {
                estimatedRenovationCost: "number",
                postRenoValue: "number",
                flippingRoi: "number",
                rentalRoiAfter5Years: "number",
                breakdown: "string[]",
                marketContext: "object"
            }
        };
    }

    async processTask(payload: any): Promise<any> {
        const { city, district, sizeSqm, condition, purchasePrice, userBudget } = payload;

        // 1. Fetch REAL market appreciation data from INE
        let marketContext = null;
        try {
            const priceData = await ineClient.getHousingPriceIndex(city as any, 12);

            if (priceData && priceData.length > 0) {
                const latestIndex = priceData[0].priceIndex;
                const yearAgoIndex = priceData[11]?.priceIndex || latestIndex;
                const actualAppreciation = ((latestIndex - yearAgoIndex) / yearAgoIndex) * 100;

                marketContext = {
                    currentPriceIndex: latestIndex,
                    yearOverYearAppreciation: actualAppreciation,
                    marketTrend: actualAppreciation > 5 ? 'Strong Growth' :
                        actualAppreciation > 2 ? 'Moderate Growth' :
                            actualAppreciation > -2 ? 'Stable' : 'Declining',
                    dataSource: 'INE Official Statistics'
                };
            }
        } catch (error) {
            console.warn('INE data unavailable, using AI estimates:', error);
        }

        const responseSchema: Schema = {
            type: Type.OBJECT,
            properties: {
                estimatedRenovationCost: { type: Type.NUMBER },
                postRenoValue: { type: Type.NUMBER },
                potentialMonthlyRent: { type: Type.NUMBER },
                grossYield: { type: Type.NUMBER },
                rentalRoiAfter5Years: { type: Type.NUMBER },
                flippingRoi: { type: Type.NUMBER },
                investmentPotentialScore: { type: Type.NUMBER },
                breakdown: { type: Type.ARRAY, items: { type: Type.STRING } },
                marketAnalysis: { type: Type.STRING },
                designConcept: {
                    type: Type.OBJECT,
                    properties: {
                        styleName: { type: Type.STRING },
                        description: { type: Type.STRING },
                        suggestedPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
                        colorMood: { type: Type.STRING }
                    }
                }
            },
            required: ["estimatedRenovationCost", "postRenoValue", "flippingRoi", "rentalRoiAfter5Years", "breakdown"]
        };

        // 2. Enhanced prompt with REAL market data
        const prompt = `
      Act as an expert real estate investment analyst for Spain.
      
      REAL MARKET DATA (from INE):
      ${marketContext ? `
      - Current Market Trend: ${marketContext.marketTrend}
      - Year-over-Year Price Appreciation: ${marketContext.yearOverYearAppreciation.toFixed(2)}%
      - Price Index: ${marketContext.currentPriceIndex}
      
      Use this REAL appreciation rate for your 5-year ROI projections.
      ` : 'Use standard market estimates (3-5% annual appreciation)'}
      
      Property Details:
      - Location: ${city}, ${district}
      - Size: ${sizeSqm} m²
      - Condition: ${condition}
      - Purchase Price: €${purchasePrice}
      ${userBudget ? `- Fixed Renovation Budget: €${userBudget}` : '- Calculate optimal renovation budget'}

      Provide:
      1. Realistic renovation cost estimate (€800-1200/m² for major renovations in Madrid/Barcelona)
      2. Post-renovation market value
      3. Flipping ROI (immediate sale after renovation)
      4. Rental ROI (5-year hold) - USE THE REAL ${marketContext?.yearOverYearAppreciation.toFixed(1)}% appreciation rate
      5. Monthly rental potential
      6. Investment score (1-10)
      7. Cost breakdown
      8. Market analysis incorporating the real data
      9. Design concept recommendation
    `;

        const result = await this.client.models.generateContent({
            model: this.modelId,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        const analysis = JSON.parse(result.text || "{}");

        // 3. Return analysis with market context
        return {
            ...analysis,
            marketContext: marketContext || { dataSource: 'AI Estimates' }
        };
    }
}
