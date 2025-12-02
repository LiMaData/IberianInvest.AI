/**
 * Idealista API Client
 * Spain's largest real estate portal - PAID API
 * 
 * Registration: https://www.idealista.com/info/api
 * Pricing: Free tier (100 req/month), Pro (€199/month for 10k req)
 */

export interface IdealistaProperty {
    propertyCode: string;
    thumbnail: string;
    externalReference: string;
    numPhotos: number;
    floor: string;
    price: number;
    propertyType: string;
    operation: 'sale' | 'rent';
    size: number;
    exterior: boolean;
    rooms: number;
    bathrooms: number;
    address: string;
    province: string;
    municipality: string;
    district: string;
    country: string;
    neighborhood: string;
    latitude: number;
    longitude: number;
    description: string;
    hasVideo: boolean;
    status: string;
    newDevelopment: boolean;
    hasLift: boolean;
    parkingSpace: {
        hasParkingSpace: boolean;
        isParkingSpaceIncludedInPrice: boolean;
    };
    priceInfo: {
        price: {
            amount: number;
            currencySuffix: string;
        };
    };
    detailedType: {
        typology: string;
    };
}

export interface IdealistaSearchParams {
    center?: string; // "lat,lng"
    distance?: number; // meters
    country?: string;
    locale?: string;
    maxItems?: number;
    numPage?: number;
    maxPrice?: number;
    minPrice?: number;
    sinceDate?: string; // "Y-M-D"
    propertyType?: 'homes' | 'offices' | 'premises' | 'garages' | 'bedrooms';
    operation?: 'sale' | 'rent';
    order?: 'priceDown' | 'priceUp' | 'publicationDate';
}

export interface IdealistaSearchResponse {
    total: number;
    totalPages: number;
    actualPage: number;
    itemsPerPage: number;
    elementList: IdealistaProperty[];
}

export class IdealistaClient {
    private apiKey: string;
    private secret: string;
    private baseUrl = 'https://api.idealista.com/3.5/es';
    private tokenCache: { token: string; expiresAt: number } | null = null;

    constructor(apiKey?: string, secret?: string) {
        this.apiKey = apiKey || process.env.IDEALISTA_API_KEY || '';
        this.secret = secret || process.env.IDEALISTA_SECRET || '';

        if (!this.apiKey || !this.secret) {
            console.warn('Idealista API credentials not configured. Set IDEALISTA_API_KEY and IDEALISTA_SECRET.');
        }
    }

    /**
     * Search for properties
     */
    async searchProperties(params: IdealistaSearchParams): Promise<IdealistaSearchResponse> {
        try {
            const token = await this.getOAuthToken();

            const searchParams = new URLSearchParams({
                country: params.country || 'es',
                locale: params.locale || 'es',
                maxItems: (params.maxItems || 50).toString(),
                numPage: (params.numPage || 1).toString(),
                operation: params.operation || 'sale',
                propertyType: params.propertyType || 'homes',
                order: params.order || 'publicationDate',
                ...(params.center && { center: params.center }),
                ...(params.distance && { distance: params.distance.toString() }),
                ...(params.maxPrice && { maxPrice: params.maxPrice.toString() }),
                ...(params.minPrice && { minPrice: params.minPrice.toString() }),
                ...(params.sinceDate && { sinceDate: params.sinceDate }),
            });

            const response = await fetch(`${this.baseUrl}/search?${searchParams}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });

            if (!response.ok) {
                throw new Error(`Idealista API error: ${response.status} ${response.statusText}`);
            }

            return await response.json();

        } catch (error) {
            console.error('Failed to search Idealista properties:', error);
            throw error;
        }
    }

    /**
     * Get property details by code
     */
    async getProperty(propertyCode: string): Promise<IdealistaProperty> {
        try {
            const token = await this.getOAuthToken();

            const response = await fetch(`${this.baseUrl}/property/${propertyCode}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error(`Idealista API error: ${response.status}`);
            }

            return await response.json();

        } catch (error) {
            console.error('Failed to fetch Idealista property:', error);
            throw error;
        }
    }

    /**
     * Get OAuth 2.0 access token
     * Tokens are valid for 1 hour, so we cache them
     */
    private async getOAuthToken(): Promise<string> {
        // Check cache
        if (this.tokenCache && this.tokenCache.expiresAt > Date.now()) {
            return this.tokenCache.token;
        }

        // Request new token
        const credentials = Buffer.from(`${this.apiKey}:${this.secret}`).toString('base64');

        const response = await fetch('https://api.idealista.com/oauth/token', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${credentials}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'grant_type=client_credentials&scope=read',
        });

        if (!response.ok) {
            throw new Error(`OAuth token request failed: ${response.status}`);
        }

        const data = await response.json();

        // Cache token (expires in 1 hour, we refresh 5 min early)
        this.tokenCache = {
            token: data.access_token,
            expiresAt: Date.now() + (data.expires_in - 300) * 1000,
        };

        return data.access_token;
    }

    /**
     * Helper: Search properties in a specific district
     */
    async searchByDistrict(
        city: string,
        district: string,
        operation: 'sale' | 'rent' = 'sale'
    ): Promise<IdealistaProperty[]> {
        // You'll need to map city/district to lat/lng
        // For now, this is a placeholder
        const coordinates = this.getCityCoordinates(city);

        const result = await this.searchProperties({
            center: `${coordinates.lat},${coordinates.lng}`,
            distance: 2000, // 2km radius
            operation,
            maxItems: 50,
        });

        // Filter by district (Idealista returns neighborhood info)
        return result.elementList.filter(p =>
            p.district?.toLowerCase().includes(district.toLowerCase())
        );
    }

    private getCityCoordinates(city: string): { lat: number; lng: number } {
        const coords: Record<string, { lat: number; lng: number }> = {
            'Madrid': { lat: 40.4168, lng: -3.7038 },
            'Barcelona': { lat: 41.3851, lng: 2.1734 },
            'Valencia': { lat: 39.4699, lng: -0.3763 },
            'Seville': { lat: 37.3891, lng: -5.9845 },
            'Bilbao': { lat: 43.2630, lng: -2.9350 },
        };

        return coords[city] || coords['Madrid'];
    }
}

// Singleton instance
export const idealistaClient = new IdealistaClient();
