const express = require("express");
const axios = require("axios");
const { XMLParser } = require("fast-xml-parser");
const { cacheMiddleware } = require("../middleware/cache");

const router = express.Router();
const parser = new XMLParser({ ignoreAttributes: false });

/**
 * GET /api/letterboxd/watchlist/:username
 *
 * Fetches and parses the public Letterboxd RSS watchlist feed.
 * Letterboxd exposes public watchlists at:
 *   https://letterboxd.com/:username/watchlist/rss
 *
 * Each item in the feed contains:
 *   - title         film title + year
 *   - letterboxd:filmTitle  clean title
 *   - letterboxd:filmYear   year
 *   - letterboxd:memberRating  user's rating (if rated)
 *   - description   HTML snippet with poster image URL
 *   - link          Letterboxd film URL
 */
router.get("/watchlist/:username", cacheMiddleware, async (req, res, next) => {
  const { username } = req.params;

  if (!username || !/^[a-zA-Z0-9_-]{1,64}$/.test(username)) {
    return res.status(400).json({ error: "Invalid username" });
  }

  try {
    const rssUrl = `https://letterboxd.com/${username}/watchlist/rss`;
    // In server/routes/letterboxd.js, replace the axios.get call:

    const encoded = encodeURIComponent(`https://letterboxd.com/${username}/watchlist/rss`);
    const proxyUrl = `https://api.allorigins.win/get?url=${encoded}`;

    const response = await axios.get(proxyUrl, { timeout: 15000 });

    if (!response.data?.contents) {
      return res.status(404).json({ error: `Could not fetch watchlist for "${username}". Is it public?` });
    }

    const parsed = parser.parse(response.data.contents);

    const items = parsed?.rss?.channel?.item;

    if (!items) {
      return res.json({ username, films: [] });
    }

    const itemArray = Array.isArray(items) ? items : [items];

    const films = itemArray.map((item) => ({
      id: item.link || item.guid,
      title: item["letterboxd:filmTitle"] || extractTitle(item.title),
      year: parseInt(item["letterboxd:filmYear"]) || null,
      letterboxdUrl: item.link,
      userRating: item["letterboxd:memberRating"] || null,
      poster: extractPosterUrl(item.description),
      // Slug used to look up streaming availability
      slug: extractSlug(item.link),
    }));

    res.json({ username, films, total: films.length });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: `Letterboxd user "${username}" not found or watchlist is private.` });
    }
    next(err);
  }
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

function extractTitle(rawTitle) {
  // RSS titles are like "The Substance (2024)" — strip year
  return rawTitle?.replace(/\s*\(\d{4}\)\s*$/, "").trim() || rawTitle;
}

function extractPosterUrl(description) {
  if (!description) return null;
  const match = description.match(/src="([^"]+)"/);
  return match ? match[1] : null;
}

function extractSlug(url) {
  // https://letterboxd.com/film/the-substance/ → the-substance
  if (!url) return null;
  const match = url.match(/\/film\/([^/]+)\/?$/);
  return match ? match[1] : null;
}

module.exports = router;
