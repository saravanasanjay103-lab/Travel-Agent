import type { TripInput, TripPlanResponse } from "@travel-agent/shared";

const gatewayUrl = import.meta.env.VITE_GATEWAY_URL ?? "http://localhost:8090";
const planEndpoint = `${gatewayUrl}/api/plan`;

export async function fetchTripPlan(input: TripInput): Promise<TripPlanResponse> {
  let response: Response;

  try {
    response = await fetch(planEndpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input)
    });
  } catch {
    throw new Error(
      `Cannot reach API at ${planEndpoint}. Start backend services with 'npm.cmd run dev' from project root.`
    );
  }

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Trip plan request failed (${response.status}) at ${planEndpoint}: ${details}`);
  }

  return (await response.json()) as TripPlanResponse;
}
