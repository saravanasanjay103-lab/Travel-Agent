export type TravelPurpose = "tour" | "business" | "education" | "regular";

export type VehiclePreference =
  | "car"
  | "bike"
  | "bus"
  | "metro"
  | "train"
  | "flight";

export type TripScope = "local" | "national" | "international";

export interface TripInput {
  currentLocation: string;
  destinationMode: "destination" | "suggest-nearby";
  destination?: string;
  budgetInr: number;
  timing: "1-day" | "weekend" | "1-week";
  purpose: TravelPurpose;
  vehicle: VehiclePreference;
  scope: TripScope;
  departureDateISO?: string;
}

export type SuggestionCategory =
  | "tourist-place"
  | "hotel"
  | "food"
  | "fuel"
  | "ev-charge"
  | "transport"
  | "travel-agent";

export interface TransparencyBreakdown {
  budgetFit: number;
  distanceFit: number;
  timingFit: number;
  trustFit: number;
  seasonFit: number;
}

export interface TransparencyMeta {
  source: string;
  score: number;
  reason: string;
  reviewStatus: "verified" | "flagged" | "unverified";
  breakdown: TransparencyBreakdown;
  comparedCostInr?: number;
}

export interface Suggestion {
  id: string;
  category: SuggestionCategory;
  title: string;
  location: string;
  estimatedCostInr: number;
  distanceKm: number;
  rating: number;
  transparency: TransparencyMeta;
  bookingUrl?: string;
}

export interface TripPlanResponse {
  query: TripInput;
  resolvedDestination: string;
  seasonContext: string;
  suggestions: Suggestion[];
  generatedAtISO: string;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}
