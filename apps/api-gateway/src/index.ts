import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import type { TripInput, TripPlanResponse } from "@travel-agent/shared";

const app = express();
const port = Number(process.env.GATEWAY_PORT ?? 8090);
const aiAnalyserUrl = process.env.AI_ANALYSER_URL ?? "http://localhost:8081";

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

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(
  rateLimit({
    windowMs: 60_000,
    limit: 90,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "api-gateway" });
});

app.post("/api/plan", async (req, res) => {
  const parseResult = tripInputSchema.safeParse(req.body);

  if (!parseResult.success) {
    return res.status(400).json({
      error: "Invalid request",
      details: parseResult.error.flatten()
    });
  }

  try {
    const response = await fetch(`${aiAnalyserUrl}/analyze`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(parseResult.data satisfies TripInput)
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(502).json({ error: "AI analyser unavailable", details: text });
    }

    const plan = (await response.json()) as TripPlanResponse;
    return res.json(plan);
  } catch (error) {
    return res.status(500).json({
      error: "Failed to generate plan",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

app.listen(port, () => {
  console.log(`[api-gateway] listening on http://localhost:${port}`);
});
