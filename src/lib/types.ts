
export interface DistrictData {
  name: string;
  avgPriceSqm: number;
  rentalYield: number;
  demandScore: number;
  offerScore: number; // Supply level 1-10
  trend: 'up' | 'down' | 'stable';
}

export interface CityData {
  id: string;
  name: string;
  lat: number;
  lng: number;
  avgPriceSqm: number;
  rentalYield: number;
  demandScore: number;
  offerScore: number; // Supply level 1-10
  trend: 'up' | 'down' | 'stable';
  description: string;
  districts: DistrictData[];
}

export interface PropertyScenario {
  city: string;
  district: string;
  purchasePrice: number;
  sizeSqm: number;
  bedrooms: number;
  bathrooms: number;
  condition: PropertyCondition;
  userRenovationBudget?: number; // Optional user override
}

export enum PropertyCondition {
  Turnkey = "Excellent Condition",
  MinorUpdates = "Minor Updates Needed",
  MajorRenovation = "Needs Major Renovation",
  Shell = "Shell / Wreck",
}

export interface DesignConcept {
  styleName: string;
  colorMood: string; // New: For search keywords (e.g. "Warm Earth Tones")
  description: string;
  suggestedPalette: string[];
  renovationFocus: string;
}

export interface RenovationEstimate {
  estimatedRenovationCost: number;
  postRenoValue: number;
  potentialMonthlyRent: number;
  grossYield: number;
  rentalRoiAfter5Years: number;
  flippingRoi: number; // New: ROI if sold immediately
  investmentPotentialScore: number; // 1-10
  breakdown: string[];
  marketAnalysis: string;
  designConcept: DesignConcept; // New: Design reference
}