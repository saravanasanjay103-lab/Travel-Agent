import "dotenv/config";
import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.DATA_AGGREGATOR_PORT ?? 8084);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "data-aggregator" });
});

app.get("/status", (_req, res) => {
  res.json({
    cache: "redis-not-wired",
    dedupe: true,
    pagination: { defaultPageSize: 10 },
    lazyLoading: true
  });
});

app.listen(port, () => {
  console.log(`[data-aggregator] listening on http://localhost:${port}`);
});
