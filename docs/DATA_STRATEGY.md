# 📊 Data Ingestion Strategy for IberianInvest.AI

## Overview
This document outlines the recommended data sources and ingestion architecture for high-quality Spanish real estate market data.

---

## 🎯 Recommended Data Sources

### **Tier 1: Official Government Data (FREE)**

#### 1. **INE (Instituto Nacional de Estadística)** ⭐ PRIMARY SOURCE
- **API**: JSON REST API (Free, Official)
- **URL**: https://www.ine.es/dyngs/DataLab/en/manual.html?cid=45
- **Data Available**:
  - Housing Price Index (IPV) - Quarterly updates
  - Property Transfer Statistics - Monthly
  - Land Price Statistics - Annual
  - Housing Stock Estimates - Annual
  - Real Estate Transaction Volume - Monthly
- **Update Frequency**: Monthly/Quarterly
- **Coverage**: National, Regional, Provincial
- **Quality**: ⭐⭐⭐⭐⭐ (Official government data)
- **Cost**: FREE

**Why INE is Essential:**
- Official source of truth for market trends
- Historical data going back decades
- Perfect for macro-level market analysis
- No rate limits or API keys required

---

### **Tier 2: Real Estate Portals (PAID)**

#### 2. **Idealista API** ⭐ RECOMMENDED FOR LISTINGS
- **API**: OAuth 2.0 REST API
- **Registration**: https://www.idealista.com/info/api
- **Data Available**:
  - Active property listings (sale/rent)
  - Detailed property specs (beds, baths, sqm, price)
  - Geolocation (lat/lng)
  - Property images
  - Agent/Agency details
  - Historical price changes
  - Market statistics per district
- **Update Frequency**: Real-time (listings updated hourly)
- **Coverage**: Spain, Portugal, Italy
- **Quality**: ⭐⭐⭐⭐⭐ (Largest Spanish portal)
- **Cost**: 
  - Free tier: 100 requests/month
  - Pro tier: €199/month (10,000 requests)
  - Enterprise: Custom pricing

**API Endpoints:**
```
GET /api/3.5/es/search
GET /api/3.5/es/property/{propertyCode}
GET /api/3.5/es/stats/price
```

#### 3. **Fotocasa** (Via Scraping API)
- **API**: Third-party (Apify, ScrapingBee)
- **Data Available**: Similar to Idealista
- **Update Frequency**: Daily batch scraping
- **Quality**: ⭐⭐⭐⭐
- **Cost**: 
  - Apify: $49/month (starter)
  - ScrapingBee: $49/month (1M API credits)

**Recommendation**: Use Idealista API instead (official, more reliable)

---

### **Tier 3: Supplementary Data**

#### 4. **Catastro (Spanish Cadastre)** - FREE
- **API**: INSPIRE WFS/WMS Services
- **URL**: https://www.catastro.minhap.es/webinspire/index.html
- **Data Available**:
  - Property boundaries (GIS data)
  - Cadastral reference numbers
  - Building age
  - Property classification
  - Tax assessment values
- **Update Frequency**: Annual
- **Quality**: ⭐⭐⭐⭐⭐ (Official)
- **Cost**: FREE

#### 5. **OpenStreetMap Overpass API** - FREE
- **API**: Overpass QL
- **Data Available**:
  - Points of interest (schools, metro, parks)
  - Neighborhood amenities
  - Public transport routes
- **Use Case**: Calculate "walkability scores" for properties
- **Cost**: FREE

---

## 🏗️ Recommended Architecture

### **Data Pipeline Design**

```
┌─────────────────────────────────────────────────────┐
│           Data Sources (Weekly/Monthly)              │
├──────────────┬──────────────┬──────────────────────┤
│   INE API    │ Idealista API│  Catastro WFS        │
│  (Monthly)   │  (Weekly)    │  (Quarterly)         │
└──────┬───────┴──────┬───────┴──────────┬───────────┘
       │              │                   │
       │              │                   │
┌──────▼──────────────▼───────────────────▼───────────┐
│         Cloud Scheduler (Cron Jobs)                  │
│   - Weekly: Idealista listings scrape                │
│   - Monthly: INE statistics update                   │
│   - Quarterly: Catastro data refresh                 │
└──────────────────────┬──────────────────────────────┘
                       │
                       │
┌──────────────────────▼──────────────────────────────┐
│         Cloud Functions (Data Processors)            │
│   - ETL: Extract, Transform, Load                    │
│   - Data validation & cleaning                       │
│   - Duplicate detection                              │
└──────────────────────┬──────────────────────────────┘
                       │
                       │
┌──────────────────────▼──────────────────────────────┐
│         BigQuery / Firestore                         │
│   - Raw data lake (BigQuery)                         │
│   - Processed data (Firestore for app queries)       │
│   - Historical snapshots                             │
└──────────────────────┬──────────────────────────────┘
                       │
                       │
┌──────────────────────▼──────────────────────────────┐
│         IberianInvest.AI App                         │
│   - Real-time queries to Firestore                   │
│   - AI agents use latest market data                 │
└──────────────────────────────────────────────────────┘
```

---

## 📅 Suggested Update Frequencies

| Data Type | Source | Frequency | Rationale |
|-----------|--------|-----------|-----------|
| **Macro Trends** | INE | Monthly | Official stats released monthly |
| **Active Listings** | Idealista | Weekly | Market changes weekly, not daily |
| **Property Details** | Catastro | Quarterly | Building data rarely changes |
| **POI/Amenities** | OSM | Quarterly | Infrastructure changes slowly |
| **Price Predictions** | AI Model | On-demand | Generated per user query |

---

## 💰 Cost Estimation (Monthly)

### **Minimal Setup (MVP)**
- INE API: **FREE**
- Catastro: **FREE**
- OpenStreetMap: **FREE**
- **Total: €0/month**

**Limitations**: No real-time listings, only macro trends

### **Recommended Setup (Production)**
- INE API: **FREE**
- Idealista API Pro: **€199/month** (10k requests)
- Catastro: **FREE**
- Cloud Functions: **~€10/month** (weekly batch jobs)
- BigQuery Storage: **~€5/month** (100GB)
- Firestore: **~€15/month** (reads/writes)
- **Total: ~€229/month**

### **Enterprise Setup**
- All above sources
- Fotocasa scraping: **€49/month**
- Increased API limits: **€500/month**
- **Total: ~€778/month**

---

## 🚀 Implementation Roadmap

### **Phase 1: Foundation (Week 1-2)**
- [ ] Integrate INE API for macro trends
- [ ] Set up BigQuery data warehouse
- [ ] Create weekly Cloud Scheduler job
- [ ] Build basic ETL pipeline

### **Phase 2: Real Listings (Week 3-4)**
- [ ] Register for Idealista API
- [ ] Implement OAuth 2.0 authentication
- [ ] Create listing ingestion pipeline
- [ ] Build Firestore schema for properties

### **Phase 3: Enrichment (Week 5-6)**
- [ ] Add Catastro data (building age, tax values)
- [ ] Integrate OSM for walkability scores
- [ ] Create composite "Investment Score" metric

### **Phase 4: AI Enhancement (Week 7-8)**
- [ ] Train price prediction model on historical data
- [ ] Update AI agents to use real market data
- [ ] A/B test predictions vs actual sales

---

## 📝 Sample Code: INE API Integration

```typescript
// src/lib/data/ine-client.ts
export class INEClient {
  private baseUrl = 'https://servicios.ine.es/wstempus/js/EN/DATOS_TABLA';
  
  async getHousingPriceIndex(region: string): Promise<number[]> {
    // Table code for Housing Price Index
    const tableCode = '25171';
    
    const response = await fetch(
      `${this.baseUrl}/${tableCode}?nult=12` // Last 12 months
    );
    
    const data = await response.json();
    return this.parseINEResponse(data);
  }
  
  async getPropertyTransfers(province: string): Promise<TransferStats> {
    const tableCode = '18936'; // Property transfers table
    // Implementation...
  }
}
```

## 📝 Sample Code: Idealista API Integration

```typescript
// src/lib/data/idealista-client.ts
export class IdealistaClient {
  private apiKey: string;
  private secret: string;
  private baseUrl = 'https://api.idealista.com/3.5/es';
  
  async searchProperties(params: SearchParams): Promise<Property[]> {
    const token = await this.getOAuthToken();
    
    const response = await fetch(`${this.baseUrl}/search`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      method: 'POST',
      body: new URLSearchParams({
        center: `${params.lat},${params.lng}`,
        distance: '1000', // 1km radius
        propertyType: 'homes',
        operation: 'sale',
        maxItems: '50'
      })
    });
    
    return response.json();
  }
  
  private async getOAuthToken(): Promise<string> {
    // OAuth 2.0 implementation
  }
}
```

---

## 🎯 Recommended Approach for Your App

**Start with INE (Free) → Add Idealista (Paid) when you have users**

1. **MVP (Month 1-2)**: 
   - Use INE for macro trends
   - AI agents use synthetic/estimated data
   - Focus on UX and agent quality
   - **Cost: €0**

2. **Beta (Month 3-4)**:
   - Add Idealista API (100 free requests/month)
   - Test with real listings in 2-3 cities
   - Validate AI predictions
   - **Cost: €0**

3. **Production (Month 5+)**:
   - Upgrade to Idealista Pro
   - Weekly batch processing
   - Full Spain coverage
   - **Cost: €229/month**

---

## 📊 Data Quality Comparison

| Source | Accuracy | Coverage | Freshness | Cost |
|--------|----------|----------|-----------|------|
| INE | ⭐⭐⭐⭐⭐ | National | Monthly | FREE |
| Idealista | ⭐⭐⭐⭐⭐ | 95% listings | Real-time | €€€ |
| Catastro | ⭐⭐⭐⭐⭐ | 100% properties | Annual | FREE |
| Fotocasa | ⭐⭐⭐⭐ | 80% listings | Daily | €€ |

---

## 🔐 API Keys Setup

Add to your `.env.local`:

```bash
# INE (No key required - public API)

# Idealista
IDEALISTA_API_KEY=your_api_key
IDEALISTA_SECRET=your_secret

# Optional: Apify (for Fotocasa scraping)
APIFY_API_TOKEN=your_token

# BigQuery
GOOGLE_CLOUD_PROJECT_ID=your_project
```

---

## 📚 Additional Resources

- [INE API Documentation](https://www.ine.es/dyngs/DataLab/en/manual.html)
- [Idealista API Docs](https://www.idealista.com/info/api)
- [Catastro INSPIRE Services](https://www.catastro.minhap.es/webinspire/)
- [BigQuery Best Practices](https://cloud.google.com/bigquery/docs/best-practices)

---

**Next Step**: Would you like me to implement the INE integration first (free) or set up the full Idealista pipeline?
