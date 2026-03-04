require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const rateLimit = require("express-rate-limit");

const letterboxdRouter = require("./routes/letterboxd");
const streamingRouter = require("./routes/streaming");
const recommendationsRouter = require("./routes/recommendations");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────────

app.use(cors({ origin: process.env.NODE_ENV === "production" ? false : true })); app.use(express.json());

// Global rate limiter — tighten per-route in production
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", limiter);

// ─── API Routes ──────────────────────────────────────────────────────────────
// Temporary debug — add this before app.use("/api/letterboxd", ...)
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.path} — origin: ${req.headers.origin}`);
  next();
});

app.use("/api/letterboxd", letterboxdRouter);
app.use("/api/streaming", streamingRouter);
app.use("/api/recommendations", recommendationsRouter);

// ─── Serve React in Production ───────────────────────────────────────────────

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../dist/index.html"));
  });
}

// ─── Error Handler ───────────────────────────────────────────────────────────

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`\n🎬 StreamList server running on http://localhost:${PORT}`);
  console.log(`   Mode: ${process.env.NODE_ENV || "development"}\n`);
});
