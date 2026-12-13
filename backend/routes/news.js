const express = require('express');
const { db } = require('../database');
const rss = require('../services/rss.service');

const router = express.Router();
let lastManualRefreshAt = 0;

router.get('/stats', (req, res) => {
  const totalArticles = db.prepare('SELECT COUNT(*) AS count FROM articles').get().count;
  const totalSources = db.prepare('SELECT COUNT(DISTINCT source) AS count FROM articles').get().count;
  const totalBookmarks = db.prepare('SELECT COUNT(*) AS count FROM bookmarks').get().count;
  const status = rss.getFetchStatus();
  res.json({
    totalArticles,
    totalSources,
    totalBookmarks,
    lastRefresh: status.lastRefresh,
    lastAttempt: status.lastAttempt,
    successfulFeeds: status.successfulFeeds,
    failedFeeds: status.failedFeeds,
    isFetching: status.isFetching,
  });
});

router.get('/sources', (req, res) => {
  const sources = db.prepare("SELECT DISTINCT source FROM articles WHERE source <> '' ORDER BY source COLLATE NOCASE").all();
  res.json({ sources: sources.map((row) => row.source) });
});

router.get('/refresh/status', (req, res) => {
  res.json(rss.getFetchStatus());
});

router.post('/refresh', async (req, res) => {
  const status = rss.getFetchStatus();
  if (status.isFetching) return res.status(409).json({ message: 'A news refresh is already running.' });
  const elapsed = Date.now() - lastManualRefreshAt;
  if (lastManualRefreshAt && elapsed < 60000) {
    return res.status(429).json({ message: `Please wait ${Math.ceil((60000 - elapsed) / 1000)} seconds before refreshing again.` });
  }
  lastManualRefreshAt = Date.now();
  const started = rss.fetchAllNews();
  res.status(202).json({ message: 'News refresh started.', refresh: await Promise.resolve(started) });
});

router.get('/', (req, res) => {
  const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
  const limit = Math.max(1, Math.min(50, Number.parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;
  const where = [];
  const params = [];

  if (req.query.category && req.query.category !== 'All News') {
    where.push('a.category = ?');
    params.push(String(req.query.category));
  }
  if (req.query.source) {
    where.push('a.source = ?');
    params.push(String(req.query.source));
  }
  if (req.query.search) {
    const search = `%${String(req.query.search).slice(0, 100)}%`;
    where.push('(LOWER(a.title) LIKE LOWER(?) OR LOWER(a.description) LIKE LOWER(?))');
    params.push(search, search);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const count = db.prepare(`SELECT COUNT(*) AS count FROM articles a ${whereSql}`).get(...params).count;
  const articles = db.prepare(`
    SELECT a.*, EXISTS(SELECT 1 FROM bookmarks b WHERE b.article_id = a.id) AS is_bookmarked
    FROM articles a
    ${whereSql}
    ORDER BY a.published_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  res.json({
    articles,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  });
});

module.exports = router;
