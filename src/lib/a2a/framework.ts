
import { GoogleGenAI } from "@google/genai";

// A2A Protocol Types
export interface AgentCard {
    name: string;
    version: string;
    description: string;
    capabilities: string[];
    inputs: Record<string, any>;
    outputs: Record<string, any>;
    pricing?: string;
}

export interface A2AMessage {
    taskId: string;
    type: 'TASK_REQUEST' | 'TASK_RESPONSE' | 'ERROR' | 'STATUS_UPDATE';
    payload: any;
    timestamp: string;
}

// Base A2A Agent Class
export abstract class A2AAgent {
    protected client: GoogleGenAI;
    protected modelId: string = "gemini-2.0-flash"; // Using latest Gemini

    constructor(apiKey: string) {
        this.client = new GoogleGenAI({ apiKey });
    }

    abstract getCard(): AgentCard;

    abstract processTask(payload: any): Promise<any>;

    // Standardized A2A Response Wrapper
    async handleRequest(request: Request): Promise<Response> {
        try {
            const body = await request.json();

            // 1. Handshake / Discovery (GET) - handled by separate route usually, but here for simplicity
            if (request.method === 'GET') {
                return Response.json(this.getCard());
            }

            // 2. Task Execution (POST)
            const result = await this.processTask(body);

            const response: A2AMessage = {
                taskId: crypto.randomUUID(),
                type: 'TASK_RESPONSE',
                payload: result,
                timestamp: new Date().toISOString()
            };

            return Response.json(response);

        } catch (error: any) {
            console.error(`Agent Error: ${error.message}`);
            return Response.json({
                taskId: 'error',
                type: 'ERROR',
                payload: { message: error.message },
                timestamp: new Date().toISOString()
            }, { status: 500 });
        }
    }
}
