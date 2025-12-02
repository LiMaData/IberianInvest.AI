# Firebase Setup Guide for IberianInvest.AI

## Quick Start

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Login to Firebase

```bash
firebase login
```

### 3. Initialize Firebase Project

```bash
cd IberianInvest.AI
firebase init
```

**Select these features:**
- ◉ Firestore
- ◉ Functions
- ◯ Hosting (optional)

**Configuration:**
- Use existing project or create new
- Firestore rules: `firestore.rules`
- Firestore indexes: `firestore.indexes.json`
- Functions language: **TypeScript**
- ESLint: Yes
- Install dependencies: Yes

### 4. Deploy Functions

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

### 5. Set Environment Variables

```bash
firebase functions:config:set \
  ine.api_url="https://servicios.ine.es/wstempus/js/EN"
```

### 6. Test Locally (Optional)

```bash
firebase emulators:start --only functions,firestore
```

---

## Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /market_data/{document=**} {
      allow read: if true;
      allow write: if false;
    }
    
    match /city_stats/{document=**} {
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

## Verify Deployment

```bash
# List deployed functions
firebase functions:list

# Check logs
firebase functions:log --only weeklyMarketSync

# Manually trigger
gcloud functions call weeklyMarketSync --region=us-central1
```

---

## Troubleshooting

**Issue: "Permission denied"**
```bash
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member=serviceAccount:YOUR_PROJECT_ID@appspot.gserviceaccount.com \
  --role=roles/datastore.user
```

**Issue: "Function not found"**
```bash
# Redeploy
firebase deploy --only functions --force
```

---

**Done!** Your Cloud Functions are now running on schedule.
