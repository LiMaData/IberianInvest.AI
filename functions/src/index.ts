/**
 * Cloud Functions for IberianInvest.AI
 * 
 * Weekly batch processing for market data ingestion
 * Deploy with: firebase deploy --only functions
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

/**
 * Weekly Market Data Sync
 * Runs every Sunday at 2 AM UTC
 * 
 * Schedule: 0 2 * * 0
 */
export const weeklyMarketSync = functions
    .runWith({
        timeoutSeconds: 540, // 9 minutes
        memory: '1GB'
    })
    .pubsub
    .schedule('0 2 * * 0')
    .timeZone('Europe/Madrid')
    .onRun(async (context) => {
        console.log('Starting weekly market data sync...');

        const db = admin.firestore();
        const timestamp = admin.firestore.FieldValue.serverTimestamp();

        try {
            // 1. Fetch INE Housing Price Index
            const ineData = await fetchINEData();

            // 2. Store in Firestore
            await db.collection('market_data').doc('latest_ine').set({
                ...ineData,
                updatedAt: timestamp,
                source: 'INE'
            });

            // 3. Update city-level aggregates
            await updateCityAggregates(db, ineData);

            console.log('✅ Weekly sync completed successfully');
            return { success: true, timestamp: new Date().toISOString() };

        } catch (error) {
            console.error('❌ Weekly sync failed:', error);
            throw error;
        }
    });

/**
 * Monthly Statistics Update
 * Runs on the 1st of each month at 3 AM UTC
 * 
 * Schedule: 0 3 1 * *
 */
export const monthlyStatsUpdate = functions
    .runWith({
        timeoutSeconds: 540,
        memory: '1GB'
    })
    .pubsub
    .schedule('0 3 1 * *')
    .timeZone('Europe/Madrid')
    .onRun(async (context) => {
        console.log('Starting monthly statistics update...');

        const db = admin.firestore();

        try {
            // 1. Fetch comprehensive INE statistics
            const [priceIndex, transfers] = await Promise.all([
                fetchINEPriceIndex(),
                fetchINETransfers()
            ]);

            // 2. Calculate trends and insights
            const insights = calculateMarketInsights(priceIndex, transfers);

            // 3. Store monthly snapshot
            await db.collection('monthly_snapshots').add({
                month: new Date().toISOString().substring(0, 7), // YYYY-MM
                priceIndex,
                transfers,
                insights,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });

            console.log('✅ Monthly update completed');
            return { success: true };

        } catch (error) {
            console.error('❌ Monthly update failed:', error);
            throw error;
        }
    });

/**
 * On-Demand: Fetch Idealista Listings
 * HTTP endpoint for manual triggers or testing
 */
export const fetchIdealistaListings = functions
    .runWith({
        timeoutSeconds: 300,
        memory: '512MB'
    })
    .https
    .onCall(async (data, context) => {
        // Verify authentication
        if (!context.auth) {
            throw new functions.https.HttpsError(
                'unauthenticated',
                'Must be authenticated to fetch listings'
            );
        }

        const { city, district, maxItems = 50 } = data;

        try {
            // This would call Idealista API
            // For now, return placeholder
            console.log(`Fetching listings for ${district}, ${city}`);

            return {
                success: true,
                message: 'Idealista integration pending API credentials',
                requestedParams: { city, district, maxItems }
            };

        } catch (error) {
            console.error('Failed to fetch Idealista listings:', error);
            throw new functions.https.HttpsError('internal', 'Failed to fetch listings');
        }
    });

// ============================================================================
// Helper Functions
// ============================================================================

async function fetchINEData() {
    const response = await fetch(
        'https://servicios.ine.es/wstempus/js/EN/DATOS_TABLA/25171?nult=12'
    );

    if (!response.ok) {
        throw new Error(`INE API error: ${response.status}`);
    }

    const data = await response.json();

    return {
        priceIndex: data[0]?.Data?.[0]?.Valor || null,
        period: data[0]?.Data?.[0]?.Anyo || null,
        rawData: data
    };
}

async function fetchINEPriceIndex() {
    // Fetch last 24 months for trend analysis
    const response = await fetch(
        'https://servicios.ine.es/wstempus/js/EN/DATOS_TABLA/25171?nult=24'
    );

    const data = await response.json();
    return data[0]?.Data || [];
}

async function fetchINETransfers() {
    const response = await fetch(
        'https://servicios.ine.es/wstempus/js/EN/DATOS_TABLA/18936?nult=12'
    );

    const data = await response.json();
    return data[0]?.Data || [];
}

function calculateMarketInsights(priceData: any[], transferData: any[]) {
    // Calculate year-over-year changes
    const latestPrice = parseFloat(priceData[0]?.Valor || '100');
    const yearAgoPrice = parseFloat(priceData[11]?.Valor || '100');
    const priceChange = ((latestPrice - yearAgoPrice) / yearAgoPrice) * 100;

    const latestTransfers = parseInt(transferData[0]?.Valor || '0');
    const yearAgoTransfers = parseInt(transferData[11]?.Valor || '0');
    const transferChange = ((latestTransfers - yearAgoTransfers) / yearAgoTransfers) * 100;

    return {
        priceAppreciation: priceChange,
        transferVolumeChange: transferChange,
        marketMomentum: priceChange > 5 && transferChange > 10 ? 'Strong' :
            priceChange > 2 && transferChange > 0 ? 'Moderate' :
                priceChange < 0 || transferChange < -10 ? 'Weak' : 'Stable',
        recommendation: priceChange > 5 ? 'Favorable for sellers' :
            priceChange < 0 ? 'Favorable for buyers' : 'Balanced market'
    };
}

async function updateCityAggregates(db: admin.firestore.Firestore, ineData: any) {
    const cities = ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Bilbao'];

    const batch = db.batch();

    for (const city of cities) {
        const docRef = db.collection('city_stats').doc(city.toLowerCase());
        batch.set(docRef, {
            city,
            latestINEIndex: ineData.priceIndex,
            lastUpdated: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
    }

    await batch.commit();
    console.log(`Updated ${cities.length} city aggregates`);
}
