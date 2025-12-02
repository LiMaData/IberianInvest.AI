/**
 * INE (Instituto Nacional de Estadística) API Client
 * Official Spanish government statistics - FREE API
 * 
 * Documentation: https://www.ine.es/dyngs/DataLab/en/manual.html
 */

export interface INEHousingData {
    period: string; // "2024Q3"
    priceIndex: number; // 100-based index
    yearOverYearChange: number; // Percentage
    region: string;
}

export interface INETransferData {
    period: string;
    totalTransfers: number;
    averagePrice: number;
    province: string;
}

export class INEClient {
    private baseUrl = 'https://servicios.ine.es/wstempus/js/EN';

    /**
     * Get Housing Price Index (IPV)
     * Table: 25171
     * Frequency: Quarterly
     */
    async getHousingPriceIndex(
        region: 'National' | 'Madrid' | 'Barcelona' | 'Valencia' = 'National',
        periods: number = 12
    ): Promise<INEHousingData[]> {
        try {
            const tableCode = '25171';
            const url = `${this.baseUrl}/DATOS_TABLA/${tableCode}?nult=${periods}`;

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`INE API error: ${response.status}`);
            }

            const data = await response.json();
            return this.parseHousingPriceData(data, region);

        } catch (error) {
            console.error('Failed to fetch INE housing price index:', error);
            throw error;
        }
    }

    /**
     * Get Property Transfer Statistics
     * Table: 18936
     * Frequency: Monthly
     */
    async getPropertyTransfers(
        province: string = 'Madrid',
        periods: number = 12
    ): Promise<INETransferData[]> {
        try {
            const tableCode = '18936';
            const url = `${this.baseUrl}/DATOS_TABLA/${tableCode}?nult=${periods}`;

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`INE API error: ${response.status}`);
            }

            const data = await response.json();
            return this.parseTransferData(data, province);

        } catch (error) {
            console.error('Failed to fetch INE transfer statistics:', error);
            throw error;
        }
    }

    /**
     * Get Land Price Statistics
     * Table: (TBD - check INE catalog)
     */
    async getLandPrices(region: string): Promise<any> {
        // Implementation for land prices
        // This is less frequently updated (annual)
        return [];
    }

    private parseHousingPriceData(rawData: any, region: string): INEHousingData[] {
        // Parse INE's JSON format
        // The structure is: rawData[0].Data (array of time series)

        if (!rawData || !rawData[0]?.Data) {
            return [];
        }

        return rawData[0].Data.map((item: any) => ({
            period: item.Anyo + 'Q' + this.getQuarter(item.T3),
            priceIndex: parseFloat(item.Valor),
            yearOverYearChange: this.calculateYoYChange(item.Valor, rawData[0].Data),
            region: region
        }));
    }

    private parseTransferData(rawData: any, province: string): INETransferData[] {
        if (!rawData || !rawData[0]?.Data) {
            return [];
        }

        return rawData[0].Data.map((item: any) => ({
            period: item.Anyo + '-' + item.T3,
            totalTransfers: parseInt(item.Valor),
            averagePrice: 0, // Calculate from other tables if needed
            province: province
        }));
    }

    private getQuarter(month: string): number {
        const monthNum = parseInt(month);
        return Math.ceil(monthNum / 3);
    }

    private calculateYoYChange(current: string, allData: any[]): number {
        // Calculate year-over-year percentage change
        // This requires comparing with data from 12 months ago
        return 0; // Placeholder
    }
}

// Singleton instance
export const ineClient = new INEClient();
