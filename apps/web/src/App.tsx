import { useMemo, useState } from "react";
import type { Suggestion, TripInput, TripPlanResponse } from "@travel-agent/shared";
import { fetchTripPlan } from "./lib/api";

const initialInput: TripInput = {
  currentLocation: "Bengaluru",
  destinationMode: "suggest-nearby",
  budgetInr: 5000,
  timing: "weekend",
  purpose: "tour",
  vehicle: "car",
  scope: "local"
};

function ResultCard({ item }: { item: Suggestion }) {
  return (
    <article className="rise-in rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-orange-700">{item.category}</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">{item.title}</h3>
          <p className="text-sm text-slate-600">{item.location}</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
          {item.transparency.score}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-700">
        <p>Cost: INR {item.estimatedCostInr}</p>
        <p>Distance: {item.distanceKm} km</p>
        <p>Rating: {item.rating} / 5</p>
        <p>Review: {item.transparency.reviewStatus}</p>
      </div>

      <div className="mt-3 rounded-xl border border-orange-100 bg-orange-50 p-3 text-sm text-orange-900">
        <p className="font-medium">Why this recommendation</p>
        <p className="mt-1">{item.transparency.reason}</p>
        <p className="mt-1 text-xs">Source: {item.transparency.source}</p>
      </div>

      {item.bookingUrl ? (
        <a
          href={item.bookingUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
        >
          Open Booking
        </a>
      ) : null}
    </article>
  );
}

export default function App() {
  const [input, setInput] = useState<TripInput>(initialInput);
  const [plan, setPlan] = useState<TripPlanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topScore = useMemo(
    () => (plan?.suggestions.length ? Math.max(...plan.suggestions.map((x) => x.transparency.score)) : 0),
    [plan]
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetchTripPlan(input);
      setPlan(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-8">
      <header className="rise-in rounded-3xl border border-orange-300 bg-white/80 p-6 shadow-sm backdrop-blur">
        <p className="text-xs uppercase tracking-[0.2em] text-orange-700">Transparent Planner</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">AI-Powered Travel Web Agent</h1>
        <p className="mt-3 max-w-3xl text-slate-700">
          Multi-source trip suggestions with transparent scores, budget fit, trust status, and route-aware relevance.
        </p>
      </header>

      <section className="mt-6 grid gap-6 md:grid-cols-5">
        <form onSubmit={onSubmit} className="rise-in rounded-2xl border border-orange-200 bg-white p-4 shadow-sm md:col-span-2">
          <h2 className="text-xl font-semibold text-slate-900">Trip Inputs</h2>
          <div className="mt-4 space-y-3">
            <label className="block text-sm font-medium text-slate-800">
              Current Location
              <input
                className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
                value={input.currentLocation}
                onChange={(e) => setInput((prev) => ({ ...prev, currentLocation: e.target.value }))}
              />
            </label>

            <label className="block text-sm font-medium text-slate-800">
              Budget (INR)
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
                value={input.budgetInr}
                onChange={(e) => setInput((prev) => ({ ...prev, budgetInr: Number(e.target.value) || 0 }))}
              />
            </label>

            <label className="block text-sm font-medium text-slate-800">
              Timing
              <select
                className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
                value={input.timing}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, timing: e.target.value as TripInput["timing"] }))
                }
              >
                <option value="1-day">1 day</option>
                <option value="weekend">Weekend</option>
                <option value="1-week">1 week</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-800">
              Vehicle
              <select
                className="mt-1 w-full rounded-lg border border-orange-200 px-3 py-2"
                value={input.vehicle}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, vehicle: e.target.value as TripInput["vehicle"] }))
                }
              >
                <option value="car">Car</option>
                <option value="bike">Bike</option>
                <option value="bus">Bus</option>
                <option value="metro">Metro</option>
                <option value="train">Train</option>
                <option value="flight">Flight</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-orange-600 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              {loading ? "Planning..." : "Generate Transparent Plan"}
            </button>
          </div>
        </form>

        <section className="space-y-4 md:col-span-3">
          <div className="rise-in rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-emerald-900">Transparency Snapshot</h2>
            <p className="mt-1 text-sm text-emerald-800">
              Top score: <span className="font-bold">{topScore}</span>
              {plan ? ` | Season: ${plan.seasonContext}` : " | Submit inputs to generate plan"}
            </p>
          </div>

          {error ? <p className="rounded-xl bg-red-100 p-3 text-sm text-red-800">{error}</p> : null}

          <div className="grid gap-3">
            {plan?.suggestions.map((item) => (
              <ResultCard key={item.id} item={item} />
            ))}
            {!plan && !loading ? (
              <p className="rounded-xl border border-dashed border-orange-300 bg-white/70 p-4 text-sm text-slate-600">
                Your ranked recommendations will appear here with source, score, reason, and review status.
              </p>
            ) : null}
          </div>
        </section>
      </section>
    </main>
  );
}
