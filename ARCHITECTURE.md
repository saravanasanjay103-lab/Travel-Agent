# System Architecture - Transparent Travel Web Agent

## Request Flow

1. `web` collects trip input.
2. `api-gateway` validates request and enforces rate limits.
3. `ai-analyser` runs ranking pipeline:
   - location resolution
   - season context scoring
   - budget fit filtering
   - trust/review status estimation
   - weighted ranking and explanation generation
4. Gateway returns scored recommendations to frontend.
5. Frontend renders suggestion cards with full transparency metadata.

## Services

- `apps/web`: React client UI.
- `apps/api-gateway`: unified REST entrypoint (`POST /api/plan`).
- `services/ai-analyser`: core ranking logic (`POST /analyze`).
- `services/booking-service`: booking provider metadata stub.
- `services/location-service`: route support data stub.
- `services/data-aggregator`: cache/pagination state stub.
- `packages/shared`: shared types and scoring helpers.

## Transparency Contract

Each suggestion includes:

- `source`: upstream source label
- `score`: weighted score out of 100
- `reason`: human-readable explanation
- `reviewStatus`: verified / flagged / unverified
- `breakdown`: budget, distance, timing, trust, season components

## Data Overload Controls (MVP-ready)

- Page size limit of 10 suggestions
- Ranking sort before result return
- Filter out extreme over-budget suggestions
- Service separation for later Redis cache and batched API calls
