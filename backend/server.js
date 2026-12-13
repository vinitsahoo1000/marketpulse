const path = require('path');
const express = require('express');
const { db } = require('./database');
const newsRouter = require('./routes/news');
const bookmarksRouter = require('./routes/bookmarks');
const { startScheduler } = require('./services/scheduler.service');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
    const origin = req.headers.origin;
    if (origin) {
      const allowed = new URL(origin);
      if (allowed.hostname !== '127.0.0.1' && allowed.hostname !== 'localhost') {
        return res.status(403).json({ message: 'Untrusted origin.' });
      }
    }
  }
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    uptime: Math.round(process.uptime()),
    memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
  });
});
app.use('/api/news', newsRouter);
app.use('/api/bookmarks', bookmarksRouter);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

const distPath = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(distPath));
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'), (error) => {
    if (error) res.status(404).json({ message: 'Frontend build not found. Run npm run build.' });
  });
});

app.use((error, req, res, next) => {
  console.error(error.message);
  if (res.headersSent) return next(error);
  res.status(500).json({ message: 'An unexpected server error occurred.' });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`MarketPulse backend listening at http://127.0.0.1:${port}`);
  startScheduler();
});
