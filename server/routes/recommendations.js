const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");
const rateLimit = require("express-rate-limit");

const router = express.Router();

// Tighter rate limit on the AI endpoint — it's expensive
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: { error: "Too many recommendation requests. Please wait a moment." },
});

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * POST /api/recommendations
 * Body: {
 *   watchlist: [{ title, year, userRating, genres }],
 *   ownedServices: ["netflix", "hulu", ...],
 *   country: "us"
 * }
 *
 * Returns 6 AI-generated film recommendations available on the user's services.
 */
router.post("/", aiLimiter, async (req, res, next) => {
  const { watchlist = [], ownedServices = [], country = "us" } = req.body;

  if (!watchlist.length) {
    return res.status(400).json({ error: "watchlist is required" });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: "AI recommendations not configured. Set ANTHROPIC_API_KEY in .env." });
  }

  // Build a taste profile from the watchlist
  const filmList = watchlist
    .slice(0, 30) // Limit context length
    .map((f) => `${f.title} (${f.year || "?"})${f.userRating ? ` ★${f.userRating}` : ""}`)
    .join(", ");

  const serviceNames = ownedServices.join(", ") || "any streaming service";

  const prompt = `You are a film recommendation engine. A user's Letterboxd watchlist includes: ${filmList}

Their streaming services: ${serviceNames}
Country: ${country}

Based on their cinematic taste, recommend exactly 6 films they would love that are CURRENTLY available on one of their streaming services.

Respond ONLY with a valid JSON array (no markdown fences, no preamble). Each object must have:
{
  "title": "string",
  "year": number,
  "director": "string",
  "streaming": ["serviceId1"],
  "reason": "1-2 sentence explanation based on their taste (max 50 words)",
  "tags": ["tag1", "tag2", "tag3"],
  "genres": ["Genre1", "Genre2"]
}

serviceId must be one of: netflix, hulu, hbo, prime, apple, disney, peacock, paramount
tags should be evocative descriptors like "slow cinema", "female gaze", "body horror", "deadpan comedy"
Vary genres and moods. Do not repeat directors from the watchlist. Return only the JSON array.`;

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content.find((b) => b.type === "text")?.text || "[]";

    let recommendations;
    try {
      recommendations = JSON.parse(text.replace(/```json|```/g, "").trim());
    } catch {
      return res.status(500).json({ error: "Failed to parse AI response. Please try again." });
    }

    res.json({ recommendations });
  } catch (err) {
    if (err.status === 401) {
      return res.status(500).json({ error: "Invalid Anthropic API key." });
    }
    next(err);
  }
});

module.exports = router;
