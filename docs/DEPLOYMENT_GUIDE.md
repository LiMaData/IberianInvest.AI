# 🚀 Deployment Guide - IberianInvest.AI

## Overview
This guide covers deploying the complete IberianInvest.AI stack to Google Cloud Platform.

---

## 📋 Prerequisites

1. **Google Cloud Account** with billing enabled
2. **Firebase Project** (can be the same as GCP project)
3. **Node.js 18+** installed locally
4. **gcloud CLI** installed ([Install guide](https://cloud.google.com/sdk/docs/install))
5. **Firebase CLI** installed: `npm install -g firebase-tools`

---

## 🏗️ Architecture Components

```
┌─────────────────────────────────────────────────┐
│         Cloud Run (Next.js App)                  │
│         - A2A Agent APIs                         │
│         - Frontend UI                            │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────┐
│         Cloud Functions                          │
│         - Weekly data sync (Sundays 2 AM)        │
│         - Monthly stats (1st of month)           │
└────────────────┬────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────┐
│         Firestore                                │
│         - Market data cache                      │
│         - City statistics                        │
│         - Historical snapshots                   │
└──────────────────────────────────────────────────┘
```

---

## 🔧 Step 1: Initial Setup

### 1.1 Initialize Google Cloud

```bash
# Login to Google Cloud
gcloud auth login

# Set your project
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable \
  run.googleapis.com \
  cloudfunctions.googleapis.com \
  firestore.googleapis.com \
  cloudbuild.googleapis.com \
  cloudscheduler.googleapis.com
```

### 1.2 Initialize Firebase

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project
cd IberianInvest.AI
firebase init

# Select:
# - Firestore
# - Functions
# - Hosting (optional)

# Choose your existing project or create new one
```

---

## 🐳 Step 2: Deploy Next.js App to Cloud Run

### 2.1 Build Docker Image

```bash
# Build the image
docker build -t gcr.io/YOUR_PROJECT_ID/iberianinvest-ai:latest .

# Test locally (optional)
docker run -p 3000:3000 \
  -e GOOGLE_API_KEY=your_key \
  gcr.io/YOUR_PROJECT_ID/iberianinvest-ai:latest
```

### 2.2 Push to Container Registry

```bash
# Configure Docker for GCP
gcloud auth configure-docker

# Push image
docker push gcr.io/YOUR_PROJECT_ID/iberianinvest-ai:latest
```

### 2.3 Deploy to Cloud Run

```bash
gcloud run deploy iberianinvest-ai \
  --image gcr.io/YOUR_PROJECT_ID/iberianinvest-ai:latest \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_API_KEY=your_gemini_api_key \
  --memory 1Gi \
  --cpu 1 \
  --max-instances 10 \
  --min-instances 0
```

**Expected output:**
```
Service [iberianinvest-ai] revision [iberianinvest-ai-00001-xyz] has been deployed
Service URL: https://iberianinvest-ai-xyz-ew.a.run.app
```

---

## ⚡ Step 3: Deploy Cloud Functions

### 3.1 Set Environment Variables

```bash
cd functions

# Set Firebase config
firebase functions:config:set \
  ine.api_url="https://servicios.ine.es/wstempus/js/EN" \
  idealista.api_key="your_idealista_key" \
  idealista.secret="your_idealista_secret"
```

### 3.2 Deploy Functions

```bash
# Deploy all functions
firebase deploy --only functions

# Or deploy specific functions
firebase deploy --only functions:weeklyMarketSync
firebase deploy --only functions:monthlyStatsUpdate
```

**Expected output:**
```
✔  functions[weeklyMarketSync(us-central1)] Successful create operation.
✔  functions[monthlyStatsUpdate(us-central1)] Successful create operation.
```

### 3.3 Verify Scheduled Functions

```bash
# List deployed functions
firebase functions:list

# Check logs
firebase functions:log --only weeklyMarketSync
```

---

## 🗄️ Step 4: Initialize Firestore

### 4.1 Create Firestore Database

```bash
# Create Firestore database (if not done during init)
gcloud firestore databases create --region=europe-west1
```

### 4.2 Set Up Collections

Create these collections in Firestore Console:
- `market_data` - Latest INE data
- `city_stats` - Per-city aggregates
- `monthly_snapshots` - Historical data
- `properties` - Cached Idealista listings (future)

### 4.3 Set Security Rules

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for market data
    match /market_data/{document=**} {
      allow read: if true;
      allow write: if false; // Only Cloud Functions can write
    }
    
    match /city_stats/{document=**} {
      allow read: if true;
      allow write: if false;
    }
    
    match /monthly_snapshots/{document=**} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

Deploy rules:
```bash
firebase deploy --only firestore:rules
```

---

## 🔐 Step 5: Configure Secrets

### 5.1 Using Secret Manager (Recommended)

```bash
# Create secrets
echo -n "your_gemini_api_key" | gcloud secrets create gemini-api-key --data-file=-
echo -n "your_idealista_key" | gcloud secrets create idealista-api-key --data-file=-
echo -n "your_idealista_secret" | gcloud secrets create idealista-secret --data-file=-

# Grant Cloud Run access
gcloud secrets add-iam-policy-binding gemini-api-key \
  --member=serviceAccount:YOUR_PROJECT_NUMBER-compute@developer.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor
```

### 5.2 Update Cloud Run to Use Secrets

```bash
gcloud run services update iberianinvest-ai \
  --update-secrets=GOOGLE_API_KEY=gemini-api-key:latest \
  --region=europe-west1
```

---

## 📊 Step 6: Set Up Monitoring

### 6.1 Enable Cloud Monitoring

```bash
# Create uptime check
gcloud monitoring uptime-checks create \
  --display-name="IberianInvest.AI Health Check" \
  --resource-type=uptime-url \
  --monitored-resource=https://YOUR_CLOUD_RUN_URL/api/agents/renovation
```

### 6.2 Set Up Alerts

```bash
# Alert if Cloud Run is down
gcloud alpha monitoring policies create \
  --notification-channels=YOUR_CHANNEL_ID \
  --display-name="Cloud Run Down Alert" \
  --condition-display-name="Uptime check failed" \
  --condition-threshold-value=1 \
  --condition-threshold-duration=300s
```

---

## 🧪 Step 7: Testing

### 7.1 Test Cloud Run Deployment

```bash
# Get Agent Card
curl https://YOUR_CLOUD_RUN_URL/api/agents/renovation

# Test renovation analysis
curl -X POST https://YOUR_CLOUD_RUN_URL/api/agents/renovation \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Madrid",
    "district": "Chamberí",
    "sizeSqm": 90,
    "condition": "Major Renovation",
    "purchasePrice": 450000
  }'
```

### 7.2 Test Cloud Functions

```bash
# Manually trigger weekly sync
gcloud functions call weeklyMarketSync --region=us-central1

# Check logs
gcloud functions logs read weeklyMarketSync --region=us-central1 --limit=50
```

### 7.3 Verify Firestore Data

```bash
# Install Firebase CLI tools
npm install -g @google-cloud/firestore

# Query data
firebase firestore:get market_data/latest_ine
```

---

## 💰 Step 8: Cost Optimization

### 8.1 Set Budget Alerts

```bash
# Create budget (€50/month)
gcloud billing budgets create \
  --billing-account=YOUR_BILLING_ACCOUNT \
  --display-name="IberianInvest.AI Monthly Budget" \
  --budget-amount=50EUR \
  --threshold-rule=percent=50 \
  --threshold-rule=percent=90 \
  --threshold-rule=percent=100
```

### 8.2 Configure Auto-scaling

```bash
# Update Cloud Run scaling
gcloud run services update iberianinvest-ai \
  --min-instances=0 \
  --max-instances=5 \
  --concurrency=80 \
  --cpu-throttling \
  --region=europe-west1
```

---

## 🔄 Step 9: CI/CD Setup (Optional)

### 9.1 GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Cloud Run

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Cloud SDK
        uses: google-github-actions/setup-gcloud@v1
        with:
          service_account_key: ${{ secrets.GCP_SA_KEY }}
          project_id: ${{ secrets.GCP_PROJECT_ID }}
      
      - name: Build and Push
        run: |
          gcloud builds submit --tag gcr.io/${{ secrets.GCP_PROJECT_ID }}/iberianinvest-ai
      
      - name: Deploy to Cloud Run
        run: |
          gcloud run deploy iberianinvest-ai \
            --image gcr.io/${{ secrets.GCP_PROJECT_ID }}/iberianinvest-ai \
            --region europe-west1 \
            --platform managed
```

---

## 📈 Expected Costs (Monthly)

| Service | Usage | Cost |
|---------|-------|------|
| Cloud Run | 100k requests, 1GB RAM | ~€5 |
| Cloud Functions | 2 scheduled runs/week | ~€2 |
| Firestore | 1M reads, 10k writes | ~€3 |
| Cloud Storage | 10GB | ~€0.20 |
| Cloud Build | 10 builds/month | FREE (120 min/day) |
| **Total** | | **~€10-15/month** |

With Idealista API: **+€199/month**

---

## 🐛 Troubleshooting

### Issue: Cloud Run deployment fails

```bash
# Check build logs
gcloud builds list --limit=5

# View specific build
gcloud builds log BUILD_ID
```

### Issue: Cloud Function not triggering

```bash
# Check scheduler jobs
gcloud scheduler jobs list

# Manually run job
gcloud scheduler jobs run weeklyMarketSync

# Check function logs
gcloud functions logs read weeklyMarketSync --limit=100
```

### Issue: Firestore permission denied

```bash
# Check IAM roles
gcloud projects get-iam-policy YOUR_PROJECT_ID

# Grant Cloud Functions access to Firestore
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member=serviceAccount:YOUR_PROJECT_ID@appspot.gserviceaccount.com \
  --role=roles/datastore.user
```

---

## ✅ Post-Deployment Checklist

- [ ] Cloud Run service is accessible
- [ ] All 3 agent APIs return valid responses
- [ ] Cloud Functions are scheduled correctly
- [ ] Firestore contains INE data
- [ ] Monitoring alerts are configured
- [ ] Budget alerts are set
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Backup strategy in place

---

## 🔗 Useful Commands

```bash
# View all services
gcloud run services list

# Update environment variable
gcloud run services update iberianinvest-ai \
  --update-env-vars KEY=VALUE

# View logs in real-time
gcloud run services logs tail iberianinvest-ai

# Delete service
gcloud run services delete iberianinvest-ai

# Rollback to previous revision
gcloud run services update-traffic iberianinvest-ai \
  --to-revisions=REVISION_NAME=100
```

---

## 📚 Additional Resources

- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Cloud Functions Documentation](https://cloud.google.com/functions/docs)
- [Firestore Documentation](https://cloud.google.com/firestore/docs)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)

---

**Need help?** Check the [troubleshooting section](#-troubleshooting) or open an issue on GitHub.
