import "dotenv/config";
import cors from "cors";
import express from "express";
import {
  computeBudgetFit,
  computeDistanceFit,
  computeFinalScore,
  computeSeasonFit,
  computeTimingFit,
  computeTrustFit,
  type Suggestion,
  type TripInput,
  type TripPlanResponse
} from "@travel-agent/shared";
import { z } from "zod";

const app = express();
const port = Number(process.env.AI_ANALYSER_PORT ?? 8081);

const tripInputSchema = z.object({
  currentLocation: z.string().min(2),
  destinationMode: z.enum(["destination", "suggest-nearby"]),
  destination: z.string().optional(),
  budgetInr: z.number().positive(),
  timing: z.enum(["1-day", "weekend", "1-week"]),
  purpose: z.enum(["tour", "business", "education", "regular"]),
  vehicle: z.enum(["car", "bike", "bus", "metro", "train", "flight"]),
  scope: z.enum(["local", "national", "international"]),
  departureDateISO: z.string().optional()
});

const seedSuggestions: Omit<Suggestion, "transparency">[] = [
  {
    id: "tp-1",
    category: "tourist-place",
    title: "Riverside Heritage Walk",
    location: "Old Town",
    estimatedCostInr: 400,
    distanceKm: 8,
    rating: 4.6
  },
  {
    id: "ht-1",
    category: "hotel",
    title: "CityNest Budget Hotel",
    location: "Central District",
    estimatedCostInr: 1800,
    distanceKm: 3,
    rating: 4.3,
    bookingUrl: "https://example.com/hotel/citynest"
  },
  {
    id: "fd-1",
    category: "food",
    title: "Spice Route Family Kitchen",
    location: "Market Road",
    estimatedCostInr: 350,
    distanceKm: 2.2,
    rating: 4.5
  },
  {
    id: "ev-1",
    category: "ev-charge",
    title: "ChargePoint Hub - NH48",
    location: "NH48 Service Lane",
    estimatedCostInr: 200,
    distanceKm: 14,
    rating: 4.1
  },
  {
    id: "fl-1",
    category: "fuel",
    title: "HP Fuel Station - East Bypass",
    location: "East Bypass",
    estimatedCostInr: 250,
    distanceKm: 11,
    rating: 4
  },
  {
    id: "tr-1",
    category: "transport",
    title: "Express Intercity Bus",
    location: "Main Bus Terminal",
    estimatedCostInr: 950,
    distanceKm: 6,
    rating: 4.2,
    bookingUrl: "https://example.com/bus/express-intercity"
  },
  {
    id: "ag-1",
    category: "travel-agent",
    title: "Verified Holidays Co.",
    location: "Business Avenue",
    estimatedCostInr: 2400,
    distanceKm: 1.3,
    rating: 4.4,
    bookingUrl: "https://example.com/agents/verified-holidays"
  }
];

function resolveLocation(input: TripInput): string {
  if (input.destinationMode === "destination" && input.destination) return input.destination;
  return `${input.currentLocation} (nearby suggestions)`;
}

function getSeasonContext(): { label: string; score: number } {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 6) return { label: "Summer travel season", score: 0.85 };
  if (month >= 7 && month <= 9) return { label: "Monsoon conditions", score: 0.6 };
  return { label: "Pleasant weather season", score: 0.92 };
}

function reviewStatusByRating(rating: number): "verified" | "flagged" | "unverified" {
  if (rating >= 4.4) return "verified";
  if (rating < 4) return "flagged";
  return "unverified";
}

function categoryTimingWeight(category: Suggestion["category"]): number {
  if (category === "fuel" || category === "ev-charge") return 1;
  if (category === "transport") return 0.95;
  if (category === "hotel") return 0.9;
  return 0.85;
}

function buildReason(category: Suggestion["category"], score: number, budgetFit: number, trustFit: number): string {
  const categoryHint =
    category === "tourist-place"
      ? "high visit relevance"
      : category === "hotel"
        ? "stay convenience"
        : category === "food"
          ? "route meal value"
          : category === "transport"
            ? "affordable transit"
            : category === "fuel"
              ? "fuel stop alignment"
              : category === "ev-charge"
                ? "charging availability"
                : "verified planner support";

  return `Recommended for ${categoryHint}; score ${score}/100 with budget-fit ${Math.round(
    budgetFit * 100
  )}% and trust-fit ${Math.round(trustFit * 100)}%.`;
}

function generatePlan(input: TripInput): TripPlanResponse {
  const resolvedDestination = resolveLocation(input);
  const season = getSeasonContext();

  const ranked = seedSuggestions
    .map((candidate) => {
      const reviewStatus = reviewStatusByRating(candidate.rating);
      const budgetFit = computeBudgetFit(candidate.estimatedCostInr, input.budgetInr);
      const distanceFit = computeDistanceFit(candidate.distanceKm, input.timing);
      const timingFit = computeTimingFit(categoryTimingWeight(candidate.category), input.timing);
      const trustFit = computeTrustFit(candidate.rating, reviewStatus);
      const seasonFit = computeSeasonFit(season.score);
      const score = computeFinalScore({ budgetFit, distanceFit, timingFit, trustFit, seasonFit });

      return {
        ...candidate,
        transparency: {
          source: "aggregated-mock:v1",
          score,
          reason: buildReason(candidate.category, score, budgetFit, trustFit),
          reviewStatus,
          breakdown: { budgetFit, distanceFit, timingFit, trustFit, seasonFit },
          comparedCostInr: Math.min(candidate.estimatedCostInr, input.budgetInr)
        }
      } as Suggestion;
    })
    .filter((x) => x.estimatedCostInr <= input.budgetInr * 1.2)
    .sort((a, b) => b.transparency.score - a.transparency.score);

  const pageSize = 10;
  return {
    query: input,
    resolvedDestination,
    seasonContext: season.label,
    suggestions: ranked.slice(0, pageSize),
    generatedAtISO: new Date().toISOString(),
    pagination: {
      page: 1,
      pageSize,
      total: ranked.length
    }
  };
}

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "ai-analyser" });
});

app.post("/analyze", (req, res) => {
  const parseResult = tripInputSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({
      error: "Invalid trip input",
      details: parseResult.error.flatten()
    });
  }

  return res.json(generatePlan(parseResult.data));
});

app.listen(port, () => {
  console.log(`[ai-analyser] listening on http://localhost:${port}`);
});
