import { A2AAgent, AgentCard } from "@/lib/a2a/framework";
import { Schema, Type } from "@google/genai";
import { ineClient } from "@/lib/data/ine-client";

export class MarketAgent extends A2AAgent {
    getCard(): AgentCard {
        return {
            name: "Market Opportunity Scanner",
            version: "0.3.0",
            description: "Analyzes real estate market tension using official INE data and AI insights.",
            capabilities: ["market_analysis", "trend_spotting", "real_data_integration"],
            inputs: {
                city: "string",
                district: "string"
            },
            outputs: {
                marketTension: "string",
                averagePriceSqm: "number",
                topOpportunities: "string[]",
                realMarketData: "object"
            }
        };
    }

    async processTask(payload: any): Promise<any> {
        const { city, district } = payload;

        // 1. Fetch REAL market data from INE (Spanish government statistics)
        let ineData = null;
        try {
            const [priceIndex, transfers] = await Promise.all([
                ineClient.getHousingPriceIndex(city as any, 12),
                ineClient.getPropertyTransfers(city, 12)
            ]);

            ineData = {
                priceIndex: priceIndex[0]?.priceIndex || 100,
                yearOverYearChange: priceIndex[0]?.yearOverYearChange || 0,
                recentTransfers: transfers[0]?.totalTransfers || 0,
                trend: priceIndex[0]?.yearOverYearChange > 3 ? 'Rising' :
                    priceIndex[0]?.yearOverYearChange < -3 ? 'Falling' : 'Stable'
            };
        } catch (error) {
            console.warn('INE data fetch failed, using AI estimates:', error);
        }

        const responseSchema: Schema = {
            type: Type.OBJECT,
            properties: {
                district: { type: Type.STRING },
                marketTension: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                averagePriceSqm: { type: Type.NUMBER },
                yearOverYearGrowth: { type: Type.NUMBER },
                rentalYield: { type: Type.NUMBER },
                topOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                investmentVerdict: { type: Type.STRING },
                dataSource: { type: Type.STRING }
            },
            required: ["marketTension", "averagePriceSqm", "topOpportunities", "investmentVerdict"]
        };

        // 2. Enhance AI prompt with REAL data
        const prompt = `
      Act as a senior real estate market analyst for Spain.

      REAL MARKET DATA (from INE - Spanish National Statistics Institute):
      ${ineData ? `
      - Housing Price Index: ${ineData.priceIndex} (100 = base year)
      - Year-over-Year Change: ${ineData.yearOverYearChange}%
      - Market Trend: ${ineData.trend}
      - Recent Property Transfers: ${ineData.recentTransfers} transactions/month
      ` : 'Data unavailable - use your best estimates'}

      Location: ${district}, ${city}

      Based on this REAL data, provide:
      1. Market Tension (High/Medium/Low) - Is demand exceeding supply?
      2. Average price per m² estimate for this district
      3. Year-over-year growth projection
      4. Expected rental yield
      5. Top 3 investment opportunities specific to this area
      6. Overall investment verdict

      Be specific and actionable. Reference the real data in your analysis.
    `;

        const result = await this.client.models.generateContent({
            model: this.modelId,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            }
        });

        const aiAnalysis = JSON.parse(result.text || "{}");

        // 3. Return combined real data + AI insights
        return {
            ...aiAnalysis,
            realMarketData: ineData,
            dataSource: ineData ? "INE (Official) + AI Analysis" : "AI Estimates Only"
        };
    }
}
