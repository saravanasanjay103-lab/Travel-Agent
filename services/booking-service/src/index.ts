import "dotenv/config";
import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.BOOKING_SERVICE_PORT ?? 8082);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "booking-service" });
});

app.get("/providers", (_req, res) => {
  res.json({
    bus: ["RedBus", "KSRTC"],
    train: ["IRCTC"],
    flight: ["Skyscanner", "Amadeus"],
    hotel: ["Booking.com", "Goibibo"],
    metro: ["Local Transit API"]
  });
});

app.listen(port, () => {
  console.log(`[booking-service] listening on http://localhost:${port}`);
});
