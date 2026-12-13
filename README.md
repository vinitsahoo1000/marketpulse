# MarketPulse India

MarketPulse India is a lightweight personal news aggregator for Indian stock market, business, economy, finance and banking news.

## Features

- RSS aggregation in a 15-minute background schedule
- SQLite storage with 30-day unbookmarked article retention
- Category, publisher and keyword filtering
- Pagination and saved bookmarks
- Responsive dark financial dashboard
- Manual refresh with live refresh status

## Technology

- React, JavaScript and Vite
- Plain CSS and Lucide React
- Node.js and Express
- `rss-parser`, `node-cron`
- Built-in `node:sqlite`

## Setup

Node.js 24 LTS is recommended. The app is compatible with Node.js 22.13+ when `node:sqlite` is available.

```powershell
npm run setup
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://127.0.0.1:3000`

## Build and production

```powershell
npm run build
npm start
```

The Express server serves `frontend/dist` and is available at `http://127.0.0.1:3000`.

## Database

The SQLite database is created automatically at `backend/data/marketpulse.db`. It is ignored by Git and must not be committed.

For a live backup, use SQLite's backup mechanism or the SQLite CLI `.backup` command. Do not copy an active WAL-mode database file directly.

## RSS configuration

Feeds are defined in `backend/config/feeds.js`. The refresh job fetches enabled feeds sequentially, skips articles older than 30 days and inserts exact URL duplicates only once.

## API

- `GET /api/health`
- `GET /api/news`
- `GET /api/news/stats`
- `GET /api/news/sources`
- `POST /api/news/refresh`
- `GET /api/news/refresh/status`
- `GET /api/bookmarks`
- `POST /api/bookmarks/:articleId`
- `DELETE /api/bookmarks/:articleId`

News supports `page`, `limit`, `category`, `source` and `search` query parameters.

## Security and deployment

The server binds to `127.0.0.1` and does not expose registration, authentication or public CORS. It is intended to remain local-only until an authentication proxy such as Cloudflare Access is configured.

For Android/Termux deployment, use Node.js 24, install dependencies with `npm ci`, build the frontend, and run `npm start` with PM2. Termux or phone resets may delete the local database, so back it up regularly.
