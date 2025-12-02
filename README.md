# 🇪🇸 IberianInvest.AI

> **AI-Powered Real Estate Investment Platform for Spain**  
> Built with Next.js, Google Gemini 2.0, and A2A Protocol v0.3.0

[![A2A Protocol](https://img.shields.io/badge/A2A-v0.3.0-blue)](https://a2aprotocol.ai)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Gemini](https://img.shields.io/badge/Gemini-2.0-orange)](https://ai.google.dev)

## 🎯 Overview

IberianInvest.AI is a production-ready, **Agent-to-Agent (A2A) Protocol**-compliant platform that helps real estate investors make data-driven decisions in the Spanish market. The system uses **specialized AI agents** to analyze renovation costs, generate design concepts, and identify market opportunities—all in **under 10 seconds**.

### Key Features

- **🤖 A2A Protocol v0.3.0**: Standardized agent communication with Agent Cards
- **⚡ Sub-10s Analysis**: End-to-end property analysis in under 10 seconds
- **🏗️ 3 Specialized Agents**:
  - **Renovation Agent**: ROI calculation, cost estimation, flip vs. rental analysis
  - **Design Agent**: Interior design concepts tailored to demographics
  - **Market Agent**: Market tension analysis and opportunity scanning
- **🎨 Modern Next.js Frontend**: Real-time visualization with Recharts
- **☁️ Cloud Run Ready**: Dockerized for Google Cloud deployment
- **📊 Jupyter Notebook Demo**: Interactive API exploration

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                     │
│          (Real-time Visualization & UI)                 │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ HTTP/JSON-RPC 2.0
                 │
┌────────────────▼────────────────────────────────────────┐
│              A2A Protocol Layer                         │
│         (Agent Cards + Task Management)                 │
└─────┬──────────┬──────────┬─────────────────────────────┘
      │          │          │
      │          │          │
┌─────▼────┐ ┌──▼────┐ ┌───▼──────┐
│Renovation│ │Design │ │  Market  │
│  Agent   │ │ Agent │ │  Agent   │
└─────┬────┘ └───┬───┘ └────┬─────┘
      │          │           │
      └──────────┴───────────┘
                 │
                 │ Gemini 2.0 Flash
                 │
         ┌───────▼────────┐
         │  Google GenAI  │
         │   (Gemini API) │
         └────────────────┘
```

### A2A Protocol Implementation

Each agent exposes:
- **GET `/api/agents/{agent}`**: Returns Agent Card (capabilities, inputs, outputs)
- **POST `/api/agents/{agent}`**: Executes task and returns A2A-compliant response

**Example Agent Card** (`/api/agents/renovation`):
```json
{
  "name": "Renovation ROI Estimator",
  "version": "0.3.0",
  "description": "Calculates renovation costs and ROI for Spanish real estate.",
  "capabilities": ["cost_estimation", "roi_calculation", "flip_analysis"],
  "inputs": {
    "city": "string",
    "district": "string",
    "sizeSqm": "number",
    "condition": "string",
    "purchasePrice": "number"
  },
  "outputs": {
    "estimatedRenovationCost": "number",
    "postRenoValue": "number",
    "flippingRoi": "number",
    "rentalRoiAfter5Years": "number"
  }
}
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ 
- **npm** or **yarn**
- **Google AI Studio API Key** ([Get one here](https://aistudio.google.com/app/apikey))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/IberianInvest.AI.git
cd IberianInvest.AI

# Install dependencies
npm install

# Set up environment variables
echo "GOOGLE_API_KEY=your_api_key_here" > .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

---

## 📦 Project Structure

```
IberianInvest.AI/
├── src/
│   ├── app/
│   │   ├── api/agents/          # A2A Agent Endpoints
│   │   │   ├── renovation/route.ts
│   │   │   ├── design/route.ts
│   │   │   └── market/route.ts
│   │   ├── page.tsx             # Main UI
│   │   └── globals.css
│   ├── components/
│   │   ├── InvestmentCalculator.tsx
│   │   ├── DesignRecommender.tsx
│   │   └── Navbar.tsx
│   ├── lib/
│   │   ├── a2a/
│   │   │   └── framework.ts     # A2A Base Class
│   │   ├── agents/
│   │   │   ├── RenovationAgent.ts
│   │   │   ├── DesignAgent.ts
│   │   │   └── MarketAgent.ts
│   │   ├── constants.ts
│   │   └── types.ts
├── demo_notebook.ipynb          # Jupyter Demo
├── Dockerfile                   # Cloud Run Deployment
├── next.config.ts
└── package.json
```

---

## 🐳 Docker & Cloud Run Deployment

### Build Docker Image

```bash
docker build -t iberian-invest-ai .
```

### Run Locally with Docker

```bash
docker run -p 3000:3000 \
  -e GOOGLE_API_KEY=your_api_key \
  iberian-invest-ai
```

### Deploy to Google Cloud Run

```bash
# Authenticate with Google Cloud
gcloud auth login

# Set your project
gcloud config set project YOUR_PROJECT_ID

# Build and push to Artifact Registry
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/iberian-invest-ai

# Deploy to Cloud Run
gcloud run deploy iberian-invest-ai \
  --image gcr.io/YOUR_PROJECT_ID/iberian-invest-ai \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_API_KEY=your_api_key
```

---

## 📓 Jupyter Notebook Demo

The included `demo_notebook.ipynb` demonstrates how to interact with the A2A agents programmatically:

```python
import requests

# Query the Renovation Agent
response = requests.post('http://localhost:3000/api/agents/renovation', json={
    "city": "Madrid",
    "district": "Chamberí",
    "sizeSqm": 90,
    "condition": "Major Renovation",
    "purchasePrice": 450000
})

data = response.json()
print(f"Flip ROI: {data['payload']['flippingRoi']}%")
```

Run with:
```bash
jupyter notebook demo_notebook.ipynb
```

---

## 🧪 API Examples

### 1. Renovation Analysis

**Request:**
```bash
curl -X POST http://localhost:3000/api/agents/renovation \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Barcelona",
    "district": "Eixample",
    "sizeSqm": 100,
    "condition": "Major Renovation",
    "purchasePrice": 500000
  }'
```

**Response:**
```json
{
  "taskId": "uuid-here",
  "type": "TASK_RESPONSE",
  "payload": {
    "estimatedRenovationCost": 85000,
    "postRenoValue": 650000,
    "flippingRoi": 12.5,
    "rentalRoiAfter5Years": 45.2,
    "breakdown": ["Kitchen: €25k", "Bathrooms: €18k", "Flooring: €15k"]
  },
  "timestamp": "2025-12-02T08:00:00Z"
}
```

### 2. Design Concept Generation

**Request:**
```bash
curl -X POST http://localhost:3000/api/agents/design \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Madrid",
    "district": "Malasaña",
    "propertyType": "Loft",
    "targetDemographic": "Digital Nomads"
  }'
```

**Response:**
```json
{
  "taskId": "uuid-here",
  "type": "TASK_RESPONSE",
  "payload": {
    "styleName": "Industrial Minimalist",
    "colorPalette": ["#2C3E50", "#ECF0F1", "#E67E22"],
    "materials": ["Exposed brick", "Concrete", "Steel"],
    "visualDescription": "Open-plan layout with exposed industrial elements..."
  }
}
```

---

## 🎯 Roadmap

- [x] A2A Protocol v0.3.0 Implementation
- [x] 3 Specialized Agents (Renovation, Design, Market)
- [x] Next.js Frontend with Real-time Visualization
- [x] Docker & Cloud Run Deployment
- [x] Jupyter Notebook Demo
- [ ] Real-time Market Data Integration (Idealista API)
- [ ] Multi-city Expansion (Lisbon, Berlin, Paris)
- [ ] Image Generation for Design Concepts (Imagen 3)
- [ ] Agent Memory & Session Persistence
- [ ] WebSocket Streaming for Long-running Tasks

---

## 🤝 Contributing

This project was built for the **5-Day AI Agent Intensive Course** and **Kaggle Competition**. Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details

---

## 🙏 Acknowledgments

- **Google Gemini Team** for the powerful AI models
- **A2A Protocol Contributors** for the standardized agent framework
- **Next.js Team** for the incredible developer experience
- **5-Day AI Agent Intensive Course** for the inspiration

---

## 📧 Contact

**Project Maintainer**: Li Ma 
**Email**: imagenes.bcn2017@gmail.com
**LinkedIn**: https://www.linkedin.com/in/mali-datascience/

---

**Built with ❤️ for the Spanish Real Estate Market**
