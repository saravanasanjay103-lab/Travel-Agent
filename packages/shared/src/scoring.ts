import type { TransparencyBreakdown, TripInput } from "./types";

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

export function computeBudgetFit(estimatedCostInr: number, budgetInr: number): number {
  if (budgetInr <= 0) return 0;
  return clamp(1 - estimatedCostInr / budgetInr);
}

export function computeDistanceFit(distanceKm: number, timing: TripInput["timing"]): number {
  const preferredMax = timing === "1-day" ? 40 : timing === "weekend" ? 180 : 500;
  return clamp(1 - distanceKm / preferredMax);
}

export function computeTimingFit(categoryWeight: number, timing: TripInput["timing"]): number {
  const timingMultiplier = timing === "1-day" ? 0.9 : timing === "weekend" ? 1 : 0.95;
  return clamp(categoryWeight * timingMultiplier);
}

export function computeTrustFit(rating: number, reviewStatus: "verified" | "flagged" | "unverified"): number {
  const ratingScore = clamp(rating / 5);
  const reviewBoost = reviewStatus === "verified" ? 1 : reviewStatus === "unverified" ? 0.75 : 0.35;
  return clamp((ratingScore + reviewBoost) / 2);
}

export function computeSeasonFit(seasonScore: number): number {
  return clamp(seasonScore);
}

export function computeFinalScore(parts: TransparencyBreakdown): number {
  const weighted =
    parts.budgetFit * 0.3 +
    parts.distanceFit * 0.2 +
    parts.timingFit * 0.15 +
    parts.trustFit * 0.2 +
    parts.seasonFit * 0.15;

  return Number((weighted * 100).toFixed(2));
}
