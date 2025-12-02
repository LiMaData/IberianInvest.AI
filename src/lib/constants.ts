
import { CityData, PropertyCondition } from './types';

export const SPANISH_CITIES: CityData[] = [
  {
    id: 'madrid',
    name: 'Madrid',
    lat: 40.4168,
    lng: -3.7038,
    avgPriceSqm: 4200,
    rentalYield: 4.8,
    demandScore: 9.5,
    offerScore: 6.5,
    trend: 'up',
    description: 'High liquidity, lower yields, capital appreciation focus.',
    districts: [
      { name: 'Salamanca', avgPriceSqm: 6500, rentalYield: 3.8, demandScore: 9.8, offerScore: 4.0, trend: 'stable' },
      { name: 'Chamberí', avgPriceSqm: 5800, rentalYield: 4.1, demandScore: 9.5, offerScore: 5.2, trend: 'up' },
      { name: 'Centro', avgPriceSqm: 5200, rentalYield: 4.5, demandScore: 9.2, offerScore: 6.0, trend: 'up' },
      { name: 'Retiro', avgPriceSqm: 5900, rentalYield: 4.0, demandScore: 9.4, offerScore: 3.5, trend: 'stable' },
      { name: 'Tetuán', avgPriceSqm: 3800, rentalYield: 5.2, demandScore: 8.5, offerScore: 7.0, trend: 'up' },
      { name: 'Puente de Vallecas', avgPriceSqm: 2100, rentalYield: 7.1, demandScore: 7.8, offerScore: 8.5, trend: 'up' },
      { name: 'Carabanchel', avgPriceSqm: 2400, rentalYield: 6.5, demandScore: 8.1, offerScore: 8.0, trend: 'up' }
    ]
  },
  {
    id: 'barcelona',
    name: 'Barcelona',
    lat: 41.3874,
    lng: 2.1686,
    avgPriceSqm: 4050,
    rentalYield: 5.1,
    demandScore: 9.2,
    offerScore: 5.8,
    trend: 'stable',
    description: 'Strong tourist demand, regulatory scrutiny, consistent returns.',
    districts: [
      { name: 'Eixample', avgPriceSqm: 5100, rentalYield: 4.2, demandScore: 9.5, offerScore: 6.0, trend: 'stable' },
      { name: 'Ciutat Vella', avgPriceSqm: 4600, rentalYield: 5.5, demandScore: 9.3, offerScore: 5.5, trend: 'stable' },
      { name: 'Gràcia', avgPriceSqm: 4400, rentalYield: 4.8, demandScore: 9.1, offerScore: 4.2, trend: 'up' },
      { name: 'Sant Martí', avgPriceSqm: 3900, rentalYield: 5.3, demandScore: 8.8, offerScore: 7.0, trend: 'up' },
      { name: 'Sants-Montjuïc', avgPriceSqm: 3200, rentalYield: 5.8, demandScore: 8.4, offerScore: 6.5, trend: 'up' },
      { name: 'Nou Barris', avgPriceSqm: 2200, rentalYield: 6.9, demandScore: 7.2, offerScore: 8.0, trend: 'up' }
    ]
  },
  {
    id: 'valencia',
    name: 'Valencia',
    lat: 39.4699,
    lng: -0.3763,
    avgPriceSqm: 2300,
    rentalYield: 6.5,
    demandScore: 8.8,
    offerScore: 7.2,
    trend: 'up',
    description: 'Best value for money, growing tech hub, high yields.',
    districts: [
      { name: 'L\'Eixample', avgPriceSqm: 3100, rentalYield: 5.2, demandScore: 9.0, offerScore: 5.5, trend: 'up' },
      { name: 'Ciutat Vella', avgPriceSqm: 3300, rentalYield: 5.5, demandScore: 9.2, offerScore: 5.0, trend: 'stable' },
      { name: 'Poblats Maritims', avgPriceSqm: 2100, rentalYield: 7.2, demandScore: 8.8, offerScore: 6.0, trend: 'up' },
      { name: 'Quatre Carreres', avgPriceSqm: 1900, rentalYield: 6.8, demandScore: 8.2, offerScore: 7.5, trend: 'up' },
      { name: 'Campanar', avgPriceSqm: 2400, rentalYield: 5.9, demandScore: 8.0, offerScore: 7.0, trend: 'stable' }
    ]
  },
  {
    id: 'malaga',
    name: 'Málaga',
    lat: 36.7212,
    lng: -4.4217,
    avgPriceSqm: 2900,
    rentalYield: 5.8,
    demandScore: 9.0,
    offerScore: 6.0,
    trend: 'up',
    description: 'Tech boom ("Silicon Valley of Europe"), coastal appeal.',
    districts: [
      { name: 'Centro', avgPriceSqm: 3500, rentalYield: 5.1, demandScore: 9.4, offerScore: 5.0, trend: 'up' },
      { name: 'Este', avgPriceSqm: 3800, rentalYield: 4.5, demandScore: 9.1, offerScore: 4.0, trend: 'stable' },
      { name: 'Carretera de Cádiz', avgPriceSqm: 2200, rentalYield: 6.8, demandScore: 8.5, offerScore: 7.5, trend: 'up' },
      { name: 'Teatinos', avgPriceSqm: 2600, rentalYield: 5.9, demandScore: 8.9, offerScore: 6.5, trend: 'up' }
    ]
  },
  {
    id: 'seville',
    name: 'Seville',
    lat: 37.3891,
    lng: -5.9845,
    avgPriceSqm: 2100,
    rentalYield: 6.2,
    demandScore: 7.5,
    offerScore: 7.8,
    trend: 'stable',
    description: 'Cultural center, stable long-term rental market.',
    districts: [
      { name: 'Casco Antiguo', avgPriceSqm: 3200, rentalYield: 5.0, demandScore: 8.8, offerScore: 6.0, trend: 'stable' },
      { name: 'Triana', avgPriceSqm: 2500, rentalYield: 5.5, demandScore: 8.5, offerScore: 6.5, trend: 'up' },
      { name: 'Nervión', avgPriceSqm: 2700, rentalYield: 5.2, demandScore: 8.2, offerScore: 7.0, trend: 'stable' },
      { name: 'Macarena', avgPriceSqm: 1600, rentalYield: 7.5, demandScore: 7.0, offerScore: 8.5, trend: 'up' }
    ]
  },
  {
    id: 'bilbao',
    name: 'Bilbao',
    lat: 43.2630,
    lng: -2.9350,
    avgPriceSqm: 3100,
    rentalYield: 5.0,
    demandScore: 7.0,
    offerScore: 7.5,
    trend: 'stable',
    description: 'Industrial wealth, high quality of life, steady market.',
    districts: [
      { name: 'Abando', avgPriceSqm: 4200, rentalYield: 4.1, demandScore: 8.0, offerScore: 6.5, trend: 'stable' },
      { name: 'Deusto', avgPriceSqm: 3100, rentalYield: 4.8, demandScore: 7.5, offerScore: 7.0, trend: 'stable' },
      { name: 'Casco Viejo', avgPriceSqm: 2900, rentalYield: 5.2, demandScore: 7.8, offerScore: 7.2, trend: 'up' }
    ]
  }
];

export const CONDITIONS = [
  PropertyCondition.Turnkey,
  PropertyCondition.MinorUpdates,
  PropertyCondition.MajorRenovation,
  PropertyCondition.Shell,
];