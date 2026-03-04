# ◈ StreamList

> Your Letterboxd watchlist, finally streamable.

StreamList connects to a Letterboxd account, checks which watchlisted films are available for streaming, lets users filter by their own services, and uses Claude AI to generate taste-matched recommendations.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Redux Toolkit |
| Backend | Node.js + Express |
| AI | Anthropic Claude (claude-sonnet-4) |
| Streaming Data | Streaming Availability API (RapidAPI) |
| Watchlist Data | Letterboxd public RSS feed |
| Build | Vite |
| Caching | node-cache (in-memory) |

---

## Project Structure

```
streamlist/
├── server/
│   ├── index.js                  # Express app entry
│   ├── middleware/
│   │   └── cache.js              # In-memory response caching
│   └── routes/
│       ├── letterboxd.js         # RSS watchlist parser
│       ├── streaming.js          # Streaming availability (batch + single)
│       └── recommendations.js   # Claude AI recommendations
├── src/
│   ├── main.jsx                  # React entry point
│   ├── App.jsx                   # Screen router (connect → loading → app)
│   ├── store/
│   │   ├── index.js              # Redux store config
│   │   └── slices/
│   │       ├── userSlice.js      # Letterboxd connection state
│   │       ├── watchlistSlice.js # Films + streaming + filters
│   │       ├── servicesSlice.js  # Owned streaming services (persisted)
│   │       └── recommendationsSlice.js
│   ├── components/
│   │   ├── ConnectScreen.jsx
│   │   ├── LoadingScreen.jsx
│   │   ├── ServiceBadge.jsx
│   │   ├── Layout/
│   │   │   ├── Layout.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── Watchlist/
│   │   │   ├── MovieCard.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   └── MovieModal.jsx
│   │   └── Recommendations/
│   │       └── RecommendationCard.jsx
│   ├── pages/
│   │   ├── WatchlistPage.jsx
│   │   └── RecommendationsPage.jsx
│   ├── hooks/
│   │   └── redux.js              # Typed useAppDispatch / useAppSelector
│   ├── utils/
│   │   └── api.js                # Axios client (all server calls)
│   └── styles/
│       └── global.css
├── index.html
├── vite.config.js
├── package.json
└── .env.example
```

---

## Quick Start (Development)

### 1. Clone and install

```bash
git clone https://github.com/you/streamlist.git
cd streamlist
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Open `.env` and add your API keys (see [API Keys](#api-keys) below).

### 3. Run dev servers

```bash
npm run dev
```

This starts:
- **React** (Vite) on `http://localhost:3000`
- **Express** on `http://localhost:5000`
- Vite proxies `/api/*` → Express automatically

---

## API Keys

### Anthropic (AI Recommendations) — Required for "For You" tab

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an API key
3. Add to `.env`: `ANTHROPIC_API_KEY=sk-ant-...`

Without this key, the recommendations endpoint returns a 503. The rest of the app works fine.

### Streaming Availability API — Required for real streaming data

StreamList uses the **Streaming Availability API by Movieofthenight** via RapidAPI.

1. Sign up at [RapidAPI](https://rapidapi.com/movie-of-the-night-movie-of-the-night-default/api/streaming-availability)
2. Subscribe to the free tier (100 req/day) or a paid plan
3. Add to `.env`:
   ```
   STREAMING_API_KEY=your_rapidapi_key
   STREAMING_API_HOST=streaming-availability.p.rapidapi.com
   ```

**Without these keys**, the server returns randomized mock streaming data so you can develop the UI locally.

#### Alternative streaming APIs

| API | Notes |
|-----|-------|
| [Watchmode](https://api.watchmode.com) | Good coverage, generous free tier |
| [JustWatch (unofficial)](https://github.com/dawoudt/JustWatchAPI) | Most accurate, no official API |
| [TMDB + streaming providers](https://developer.themoviedb.org/docs) | Free, but requires extra joins |

To swap APIs, only `server/routes/streaming.js` needs to change. The Redux store and UI are API-agnostic.

---

## Making It Production Ready

### 1. Build the frontend

```bash
npm run build        # outputs to /dist
npm start            # serves React build + API from Express on PORT=5000
```

Set `NODE_ENV=production` in your `.env` (or hosting platform env vars).

### 2. Environment variables

Never commit `.env`. On your hosting platform, set:

```
NODE_ENV=production
PORT=5000
ANTHROPIC_API_KEY=...
STREAMING_API_KEY=...
STREAMING_API_HOST=...
```

### 3. Upgrade in-memory cache → Redis

The current `node-cache` is process-local and resets on restart. For production:

```bash
npm install ioredis
```

Replace `server/middleware/cache.js` with a Redis client:

```js
const Redis = require("ioredis");
const redis = new Redis(process.env.REDIS_URL);

const cacheMiddleware = async (req, res, next) => {
  const key = `cache:${req.originalUrl}`;
  const cached = await redis.get(key);
  if (cached) return res.json(JSON.parse(cached));

  const originalJson = res.json.bind(res);
  res.json = async (data) => {
    await redis.setex(key, 3600, JSON.stringify(data));
    return originalJson(data);
  };
  next();
};
```

Hosted Redis options: **Upstash** (free tier), **Redis Cloud**, **Railway**.

### 4. Add a database for user preferences

Currently, owned streaming services are stored in `localStorage`. For multi-device sync:

Recommended: **Supabase** (Postgres + Auth, free tier):
1. Create a `user_services` table: `(user_id uuid, service_id text, created_at timestamptz)`
2. Replace `localStorage` calls in `servicesSlice.js` with Supabase queries
3. Add Supabase Auth for user accounts

### 5. Add user authentication

Without auth, anyone can look up any public watchlist. To add accounts:

```bash
npm install @supabase/supabase-js
# or
npm install passport passport-local express-session
```

Middleware pattern (Express):
```js
// server/middleware/auth.js
const requireAuth = (req, res, next) => {
  if (!req.session?.userId) return res.status(401).json({ error: "Unauthorized" });
  next();
};
```

Apply to protected routes: `router.post("/recommendations", requireAuth, aiLimiter, handler)`

### 6. Letterboxd API access

Letterboxd has a **private API** for approved developers. Public RSS works for watchlists, but applying for the official API gives:
- Ratings history
- Film metadata (director, cast, genre, runtime)
- Lists and reviews

Apply at: [letterboxd.com/api-beta](https://letterboxd.com/api-beta/)

Until approved, supplement film metadata from **TMDB** (free):
```bash
npm install node-fetch
```
```js
// Enrich a film by title + year from TMDB
const tmdb = await fetch(`https://api.themoviedb.org/3/search/movie?query=${title}&year=${year}&api_key=${TMDB_KEY}`);
```

### 7. Deployment options

#### Railway (easiest — monorepo friendly)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```
Set env vars in the Railway dashboard. Zero config needed.

#### Render
- New Web Service → connect GitHub repo
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Add env vars in dashboard

#### Fly.io
```bash
npm install -g flyctl
fly launch
fly secrets set ANTHROPIC_API_KEY=... STREAMING_API_KEY=...
fly deploy
```

#### Docker (any VPS)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["node", "server/index.js"]
```

### 8. Rate limiting & abuse prevention

Current limits (adjust in `server/index.js` and `server/routes/recommendations.js`):

| Endpoint | Limit |
|----------|-------|
| All `/api` routes | 100 req / 15 min per IP |
| `/api/recommendations` | 5 req / min per IP |

For production, move to a proper rate limiter backed by Redis:
```bash
npm install rate-limiter-flexible
```

### 9. Error monitoring

```bash
npm install @sentry/node @sentry/react
```

```js
// server/index.js
const Sentry = require("@sentry/node");
Sentry.init({ dsn: process.env.SENTRY_DSN });
app.use(Sentry.Handlers.requestHandler());
// ... routes ...
app.use(Sentry.Handlers.errorHandler());
```

### 10. Watchlist privacy note

Letterboxd watchlists must be **public** for the RSS feed to work. If a user's watchlist is set to "Friends" or "You" in Letterboxd privacy settings, the feed will return 404. Surface this clearly in the connect UI.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both servers concurrently |
| `npm run client` | Vite dev server only |
| `npm run server` | Express server only (with nodemon) |
| `npm run build` | Production React build |
| `npm start` | Production server (serves built React + API) |

---

## Roadmap Ideas

- [ ] TMDB metadata enrichment (posters, genres, runtime, cast)
- [ ] JustWatch/Watchmode as streaming source
- [ ] Watchlist sync on a schedule (cron)
- [ ] Sort by: streaming status, rating, year, alphabetical
- [ ] Country selector (streaming availability varies)
- [ ] Browser extension to add films directly from Letterboxd
- [ ] Shareable watchlist view (public URL)
- [ ] PWA / offline mode

---

## License

MIT
