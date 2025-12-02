
import { RenovationAgent } from "@/lib/agents/RenovationAgent";

const agent = new RenovationAgent(process.env.GOOGLE_API_KEY || "");

export async function GET(req: Request) {
    return agent.handleRequest(req);
}

export async function POST(req: Request) {
    return agent.handleRequest(req);
}
