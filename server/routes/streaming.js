const express = require("express");
const axios = require("axios");
const { cacheMiddleware, cache } = require("../middleware/cache");

const router = express.Router();

const STREAMING_BASE = "https://streaming-availability.p.rapidapi.com";

const rapidHeaders = {
  "X-RapidAPI-Key": process.env.STREAMING_API_KEY,
};

router.get("/search", cacheMiddleware, async (req, res, next) => {
  const { title, year, country = "us" } = req.query;
  if (!title) return res.status(400).json({ error: "title is required" });

  if (!process.env.STREAMING_API_KEY) {
    return res.json(mockStreamingResult(title));
  }

  try {
    const response = await axios.get(`${STREAMING_BASE}/shows/search/title`, {
      params: { title, country, show_type: "movie" },
      headers: rapidHeaders,
      timeout: 8000,
    });

    const shows = Array.isArray(response.data) ? response.data : (response.data?.shows || []);
    const match = year
      ? shows.find((s) => String(s.releaseYear) === String(year)) || shows[0]
      : shows[0];

    if (!match) return res.json({ title, streaming: [] });

    const streaming = parseStreamingOptions(match.streamingOptions?.[country] || []);
    res.json({ title, tmdbId: match.tmdbId, imdbId: match.imdbId, streaming });
  } catch (err) {
    console.error("[streaming/search] error:", err.response?.status, JSON.stringify(err.response?.data));
    if (err.response?.status === 429) {
      return res.status(429).json({ error: "Streaming API rate limit reached." });
    }
    return res.json({ title, streaming: [] });
  }
});

router.post("/batch", async (req, res, next) => {
  const { films = [], country = "us" } = req.body;

  if (!Array.isArray(films) || films.length === 0) {
    return res.status(400).json({ error: "films array is required" });
  }

  if (!process.env.STREAMING_API_KEY) {
    const results = films.map((f) => ({ ...f, ...mockStreamingResult(f.title) }));
    return res.json({ results });
  }

  if (films.length > 500) {
    return res.status(400).json({ error: "Maximum 500 films per batch" });
  }

  try {
    const results = [];
    const chunks = chunkArray(films, 5);

    for (const chunk of chunks) {
      const chunkResults = await Promise.all(
        chunk.map(async (film) => {
          const cacheKey = `stream:${film.title}:${film.year}:${country}`;
          const cached = cache.get(cacheKey);
          if (cached) {
            console.log(`[streaming] "${film.title}" → cache hit`);
            return { ...film, streaming: cached };
          }

          try {
            const response = await axios.get(`${STREAMING_BASE}/shows/search/title`, {
              params: { title: film.title, country, show_type: "movie" },
              headers: rapidHeaders,
              timeout: 8000,
            });

            const shows = Array.isArray(response.data) ? response.data : (response.data?.shows || []);
            console.log(`[streaming] "${film.title}" → ${shows.length} shows found`);

            const match = film.year
              ? shows.find((s) => String(s.releaseYear) === String(film.year)) || shows[0]
              : shows[0];

            if (!match) return { ...film, streaming: [] };

            const streaming = parseStreamingOptions(match.streamingOptions?.[country] || []);
            console.log(`[streaming] "${film.title}" → services:`, streaming.map((s) => s.serviceId));
            cache.set(cacheKey, streaming, 86400);
            return { ...film, streaming };
          } catch (err) {
            console.log(`[streaming] "${film.title}" → ERROR:`, err.response?.status, JSON.stringify(err.response?.data));
            return { ...film, streaming: [], error: true };
          }
        })
      );

      results.push(...chunkResults);

      if (chunks.indexOf(chunk) < chunks.length - 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    res.json({ results });
  } catch (err) {
    next(err);
  }
});

function parseStreamingOptions(options) {
  return options
    .filter((o) => ["subscription", "free"].includes(o.type))
    .map((o) => ({
      serviceId: o.service?.id,
      serviceName: o.service?.name,
      type: o.type,
      link: o.link,
      quality: o.quality || null,
    }))
    .filter((o) => o.serviceId);
}

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

function mockStreamingResult(title) {
  const mockServices = [
    ["netflix"], ["hulu", "disney"], ["prime"], ["hbo"],
    ["peacock", "paramount"], ["apple"], ["netflix", "hulu"], [],
  ];
  const pool = mockServices[Math.floor(Math.random() * mockServices.length)];
  return {
    title,
    streaming: pool.map((id) => ({
      serviceId: id,
      serviceName: id,
      type: "subscription",
      link: `https://${id}.com`,
    })),
  };
}

module.exports = router;