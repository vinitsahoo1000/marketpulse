const express = require('express');
const { db } = require('../database');

const router = express.Router();

router.get('/', (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;
  const count = db.prepare('SELECT COUNT(*) AS count FROM bookmarks').get().count;
  const articles = db.prepare(`
    SELECT a.*, 1 AS is_bookmarked
    FROM bookmarks b
    JOIN articles a ON a.id = b.article_id
    ORDER BY b.created_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);
  res.json({ articles, pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) } });
});

router.post('/:articleId', (req, res) => {
  const articleId = Number.parseInt(req.params.articleId, 10);
  if (!Number.isInteger(articleId) || articleId < 1) return res.status(400).json({ message: 'Invalid article ID.' });
  const article = db.prepare('SELECT id FROM articles WHERE id = ?').get(articleId);
  if (!article) return res.status(404).json({ message: 'Article not found.' });
  try {
    db.prepare('INSERT INTO bookmarks (article_id) VALUES (?)').run(articleId);
  } catch (error) {
    if (error.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw error;
  }
  res.status(201).json({ articleId, is_bookmarked: true });
});

router.delete('/:articleId', (req, res) => {
  const articleId = Number.parseInt(req.params.articleId, 10);
  if (!Number.isInteger(articleId) || articleId < 1) return res.status(400).json({ message: 'Invalid article ID.' });
  db.prepare('DELETE FROM bookmarks WHERE article_id = ?').run(articleId);
  res.json({ articleId, is_bookmarked: false });
});

module.exports = router;
