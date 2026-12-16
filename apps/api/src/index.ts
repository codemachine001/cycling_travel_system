import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";

app.use(
  cors({
    origin: webOrigin,
    credentials: true,
  }),
);
app.use(express.json());

app.get("/api/v1/healthz", (_req, res) => {
  res.json({ ok: true, service: "cts-api", ts: new Date().toISOString() });
});

app.get("/api/v1/readyz", (_req, res) => {
  // DB check arrives in PR-003/004; scaffold reports ready without DB.
  res.json({ ok: true, db: "not_configured_yet" });
});

app.get("/api/v1/regions", (_req, res) => {
  res.json({
    data: [
      { slug: "guangdong", name: { zh: "广东", en: "Guangdong" } },
      { slug: "hong-kong", name: { zh: "香港", en: "Hong Kong" } },
    ],
  });
});

app.listen(port, () => {
  console.log(`[cts-api] listening on http://localhost:${port}`);
});
