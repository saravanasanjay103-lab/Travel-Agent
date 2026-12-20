# Transparent AI-Powered Travel Web Agent

A monorepo implementation of **Theme 2: Travel Agent - Automated Trip Planner & Booking Assistant** with a transparency-first recommendation pipeline.

## Stack

- Frontend: React + Vite + Tailwind CSS
- API Gateway: Node.js + Express
- Services: Node.js microservices (AI analyser, booking, location, data aggregator)
- Shared contracts: TypeScript package

## Architecture

- `apps/web`: input form, results dashboard, transparency panel
- `apps/api-gateway`: request validation, auth-ready middleware, orchestration
- `services/ai-analyser`: ranking + reasoning + transparency scores
- `services/booking-service`: transport/hotel booking redirects
- `services/location-service`: route support data (fuel, EV, nearby places)
- `services/data-aggregator`: normalization, dedupe, pagination stubs
- `packages/shared`: common types and scoring utilities

## Quick Start

1. Install dependencies:
   `npm.cmd install`
2. Run all services + frontend:
   `npm.cmd run dev`
3. Open app:
   `http://localhost:5173`

## Troubleshooting

- If you see `Failed to fetch` in the UI, verify gateway health at `http://localhost:8090/health`.
- Default frontend API target is `http://localhost:8090`; override with `VITE_GATEWAY_URL` in `.env` if needed.

## Implemented MVP Flow

1. User submits trip preferences.
2. Gateway calls AI analyser.
3. AI analyser computes scores (budget fit, distance fit, timing relevance, trust score) and reasons.
4. Response includes transparency metadata for each suggestion.
5. Frontend renders ranked suggestions and "Why recommended" panel.

## Next Integrations

- Real external API connectors (Google Places/Maps, OpenWeather, Skyscanner, IRCTC, RedBus)
- Redis query caching and TTL refresh
- JWT auth + user profile persistence with PostgreSQL
- Fake review validator using cross-source confidence and media checks
