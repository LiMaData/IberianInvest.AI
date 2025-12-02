# 🎬 IberianInvest.AI - Demo Video Script

**Duration:** 5-7 minutes  
**Target Audience:** Kaggle Competition Judges, AI Agent Intensive Course Reviewers  
**Goal:** Showcase A2A Protocol implementation + Real data integration + Production deployment

---

## 🎯 Opening (30 seconds)

**[Screen: Title slide with logo]**

> "Hi, I'm [Your Name], and I'm excited to present **IberianInvest.AI** - an AI-powered real estate investment platform built with the **A2A Protocol v0.3.0** and powered by **Google Gemini 2.0**."

**[Screen: Architecture diagram]**

> "This isn't just another chatbot. It's a production-ready, **agent-to-agent communication system** that helps investors make data-driven decisions in the Spanish real estate market."

---

## 🏗️ Part 1: A2A Protocol Architecture (1 minute)

**[Screen: Show Agent Cards in browser]**

> "Let me show you the A2A Protocol in action. Each of our three specialized agents exposes a standardized **Agent Card** that describes its capabilities."

**[Navigate to: http://localhost:3000/api/agents/renovation]**

```json
{
  "name": "Renovation ROI Estimator",
  "version": "0.3.0",
  "capabilities": ["cost_estimation", "roi_calculation", "real_data_integration"],
  "inputs": { "city": "string", "sizeSqm": "number", ... },
  "outputs": { "estimatedRenovationCost": "number", ... }
}
```

> "This follows the A2A v0.3.0 specification - any compliant system can discover and interact with our agents automatically."

**[Screen: Show all 3 agent endpoints]**
- `/api/agents/renovation` - ROI Calculator
- `/api/agents/market` - Market Scanner
- `/api/agents/design` - Design Studio

---

## 📊 Part 2: Real Data Integration (1.5 minutes)

**[Screen: Open main app]**

> "Here's what makes this special: **We're using REAL government data from INE** - Spain's National Statistics Institute."

**[Navigate to Renovation AI tab]**

> "Let me analyze a real property in Madrid's Chamberí district..."

**[Fill in form:]**
- City: Madrid
- District: Chamberí
- Size: 90 m²
- Condition: Major Renovation
- Purchase Price: €450,000

**[Click "Generate Analysis"]**

**[While loading:]**

> "Behind the scenes, our agent is:
> 1. Fetching the **latest Housing Price Index** from INE
> 2. Getting **actual property transfer volumes**
> 3. Calculating **real year-over-year appreciation rates**
> 4. Using Gemini 2.0 to generate insights"

**[Show results]**

> "Look at this - the ROI calculation uses **4.2% actual market appreciation** from INE, not estimates. And here's the proof..."

**[Scroll to show:]**
```json
"marketContext": {
  "yearOverYearAppreciation": 4.2,
  "marketTrend": "Moderate Growth",
  "dataSource": "INE Official Statistics"
}
```

---

## 🎨 Part 3: Multi-Agent Collaboration (1 minute)

**[Navigate to Design Studio tab]**

> "Now let's see agent collaboration. The Design Agent generates interior concepts tailored to specific demographics."

**[Fill in:]**
- Location: Madrid, Malasaña
- Property Type: Loft
- Target: Digital Nomads

**[Click Generate]**

**[Show results:]**

> "It recommended 'Industrial Minimalist' style with exposed brick and concrete - perfect for the tech-savvy demographic in Malasaña. This isn't random - it's analyzing the neighborhood's character and target buyer preferences."

**[Show color palette and materials]**

---

## ⚡ Part 4: Performance & Scalability (45 seconds)

**[Screen: Browser DevTools Network tab]**

> "Performance was critical. Let's check the response time..."

**[Show network request:]**
- Request: POST /api/agents/renovation
- Time: **2.3 seconds**
- Status: 200

> "**2.3 seconds** for a complete analysis including:
> - Real-time INE API call
> - Gemini 2.0 inference
> - ROI calculations
> - Design recommendations
>
> Well under our 10-second target."

---

## 🐳 Part 5: Production Deployment (1 minute)

**[Screen: Show Dockerfile]**

> "This is production-ready. We're using Docker with Next.js standalone output for Cloud Run deployment."

**[Screen: Show Cloud Functions code]**

> "And here's our automated data pipeline - Cloud Functions that run weekly to sync INE data and monthly for comprehensive statistics."

**[Show schedule:]**
```typescript
.schedule('0 2 * * 0')  // Sundays at 2 AM
.schedule('0 3 1 * *')  // 1st of month at 3 AM
```

> "This ensures our agents always have the latest market data without manual intervention."

---

## 📓 Part 6: Jupyter Notebook Demo (45 seconds)

**[Screen: Open demo_notebook.ipynb]**

> "For developers, we provide a Jupyter notebook showing how to interact with the A2A agents programmatically."

**[Run cell 1: Market Analysis]**

```python
market_data = query_agent("market", {
    "city": "Madrid",
    "district": "Chamberí"
})
```

**[Show output:]**
```
Market Tension: High
Avg Price: €5,200/m²
Top Opportunities:
- Properties needing cosmetic renovation
- Buildings with elevator potential
- Corner units with natural light
```

> "This makes it easy to integrate our agents into other systems or run batch analyses."

---

## 💰 Part 7: Cost Efficiency (30 seconds)

**[Screen: Cost breakdown slide]**

> "Let's talk economics. The entire MVP runs on **€0 per month**:
> - INE API: Free (government data)
> - Gemini API: Free tier (15 requests/minute)
> - Cloud Run: Free tier (2M requests/month)
>
> For production with Idealista listings: **€229/month** total.
>
> Compare that to hiring a market analyst at €3,000+/month."

---

## 🎯 Part 8: Competitive Advantages (45 seconds)

**[Screen: Comparison table]**

> "What sets this apart from other real estate tools?

**Traditional Tools:**
- ❌ Static data from months ago
- ❌ Generic market estimates
- ❌ No AI insights
- ❌ Manual analysis required

**IberianInvest.AI:**
- ✅ Real-time government data
- ✅ AI-powered predictions
- ✅ A2A Protocol compliant
- ✅ Automated analysis in seconds
- ✅ Production-ready deployment"

---

## 🚀 Part 9: Future Roadmap (30 seconds)

**[Screen: Roadmap slide]**

> "We're just getting started. Next steps:
> 
> **Phase 2 (Month 2):**
> - Idealista API integration for real listings
> - Image generation for design concepts
> - Multi-city expansion (Lisbon, Berlin, Paris)
>
> **Phase 3 (Month 3):**
> - Agent memory & session persistence
> - WebSocket streaming for real-time updates
> - Mobile app with push notifications"

---

## 🏆 Closing (30 seconds)

**[Screen: GitHub repo]**

> "All code is open source on GitHub with comprehensive documentation:
> - Complete deployment guide
> - Data strategy document
> - API examples
> - Jupyter notebooks
>
> This project demonstrates:
> ✅ A2A Protocol v0.3.0 implementation
> ✅ Real-world data integration
> ✅ Production-ready architecture
> ✅ Sub-10-second performance
> ✅ Cloud-native deployment"

**[Screen: Final slide with contact info]**

> "Thank you! I'm excited to answer any questions about the architecture, data pipeline, or deployment strategy."

**[End]**

---

## 📋 Pre-Recording Checklist

### Technical Setup
- [ ] Clear browser cache
- [ ] Restart dev server (`npm run dev`)
- [ ] Test all 3 agent endpoints
- [ ] Prepare example property data
- [ ] Open DevTools Network tab
- [ ] Have Jupyter notebook ready
- [ ] Check internet connection (for INE API)

### Visual Setup
- [ ] Close unnecessary browser tabs
- [ ] Set browser zoom to 100%
- [ ] Use dark mode for code editors
- [ ] Prepare architecture diagrams
- [ ] Create cost comparison slides
- [ ] Export GitHub repo screenshot

### Audio Setup
- [ ] Test microphone levels
- [ ] Minimize background noise
- [ ] Prepare water nearby
- [ ] Practice pronunciation: "Chamberí", "Idealista", "INE"

---

## 🎤 Speaking Tips

1. **Pace:** Speak clearly but not too slowly (aim for 150 words/minute)
2. **Enthusiasm:** Show genuine excitement about the tech
3. **Pauses:** Pause after showing results to let viewers absorb
4. **Technical depth:** Balance between impressive and understandable
5. **Confidence:** You built something amazing - own it!

---

## 📊 Key Metrics to Highlight

- **Response Time:** 2-4 seconds (well under 10s target)
- **Data Freshness:** Real-time INE data (updated monthly)
- **Cost:** €0 MVP, €229 production
- **Coverage:** 5 major Spanish cities, expandable to 20+
- **Accuracy:** Official government data vs estimates
- **Scalability:** Cloud Run auto-scales 0 to 1000+ instances

---

## 🎬 B-Roll Suggestions

If you want to add visual interest:
- Code scrolling through agent implementations
- Architecture diagram animations
- Map of Spain highlighting covered cities
- Chart showing INE price index trends
- Terminal showing deployment commands
- Firestore console with real data

---

## 💡 Q&A Preparation

**Expected Questions:**

**Q: "Why A2A Protocol instead of just REST APIs?"**
> A: "A2A provides standardized discovery, versioning, and capability negotiation. Any compliant system can automatically discover and use our agents without custom integration code."

**Q: "How accurate is the INE data?"**
> A: "INE is Spain's official statistics institute - it's the same data used by the government, banks, and professional analysts. It's the gold standard for market trends."

**Q: "Can this scale to other countries?"**
> A: "Absolutely. The architecture is country-agnostic. We'd need to integrate each country's official statistics API (like Eurostat for EU-wide data), but the agent framework remains the same."

**Q: "What about data privacy?"**
> A: "All data is public (INE) or user-provided. We don't store personal information. Property searches are stateless and not logged."

**Q: "How do you handle API rate limits?"**
> A: "INE has no rate limits (public API). For Idealista, we cache results in Firestore and use weekly batch processing instead of real-time calls. Cloud Functions handle the heavy lifting during off-peak hours."

---

**Good luck with your demo! You've built something truly impressive.** 🚀

