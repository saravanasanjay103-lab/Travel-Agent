import "dotenv/config";
import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.LOCATION_SERVICE_PORT ?? 8083);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "location-service" });
});

app.get("/route-support", (_req, res) => {
  res.json({
    fuelStations: ["HP East Bypass", "IndianOil Ring Road"],
    evStations: ["ChargePoint NH48", "EVPlug Downtown"],
    nearbySpots: ["City Museum", "Lake View Point"]
  });
});

app.listen(port, () => {
  console.log(`[location-service] listening on http://localhost:${port}`);
});
