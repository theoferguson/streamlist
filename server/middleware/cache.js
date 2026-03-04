const NodeCache = require("node-cache");

const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL) || 3600, // 1 hour default
  checkperiod: 120,
});

/**
 * Express middleware that caches GET responses by URL.
 * Usage: router.get("/path", cacheMiddleware, handler)
 */
const cacheMiddleware = (req, res, next) => {
  if (req.method !== "GET") return next();

  const key = req.originalUrl;
  const cached = cache.get(key);

  if (cached) {
    console.log(`[cache HIT] ${key}`);
    return res.json(cached);
  }

  // Monkey-patch res.json to store the response in cache
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    if (res.statusCode === 200) {
      cache.set(key, data);
      console.log(`[cache SET] ${key}`);
    }
    return originalJson(data);
  };

  next();
};

module.exports = { cache, cacheMiddleware };
