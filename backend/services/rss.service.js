const RssParser = require('rss-parser');
const feeds = require('../config/feeds');
const { db } = require('../database');
const { cleanText, validArticleUrl, toUtcIso } = require('../utils/news.utils');

const parser = new RssParser({
  timeout: 15000,
  customFields: { item: [['source', 'source']] },
});

let isFetching = false;
let lastAttemptAt = null;
let lastRefreshAt = null;
let successfulFeeds = 0;
let failedFeeds = 0;
let lastInserted = 0;

const getSetting = (key) => db.prepare('SELECT value FROM app_settings WHERE key = ?').get(key)?.value ?? null;

function loadStatus() {
  lastRefreshAt = getSetting('last_refresh_at');
  lastAttemptAt = getSetting('last_attempt_at');
  successfulFeeds = Number(getSetting('successful_feeds') || 0);
  failedFeeds = Number(getSetting('failed_feeds') || 0);
}

const setSetting = db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');

async function fetchFeed(feed) {
  try {
    const parsed = await parser.parseURL(feed.url);
    const insert = db.prepare(`
      INSERT OR IGNORE INTO articles (title, description, url, source, category, published_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    let inserted = 0;
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    db.exec('BEGIN');
    try {
      for (const item of (parsed.items || []).slice(0, 100)) {
        const title = cleanText(item.title);
        const url = validArticleUrl(item.link);
        const publishedAt = toUtcIso(item.isoDate || item.pubDate);
        if (!title || !url || !publishedAt) continue;
        if (new Date(publishedAt).getTime() < cutoff) continue;

        let publisher = feed.name;
        if (item.source && typeof item.source === 'string' && cleanText(item.source)) {
          publisher = cleanText(item.source);
        } else if (item.creator && cleanText(item.creator)) {
          publisher = cleanText(item.creator);
        } else if (item.author && cleanText(item.author)) {
          publisher = cleanText(item.author);
        }

        const description = cleanText(item.contentSnippet || item.description || '').slice(0, 300);
        if (insert.run(title, description, url, publisher, feed.category, publishedAt).changes) inserted++;
      }
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    return { success: true, inserted, name: feed.name };
  } catch (error) {
    console.error(`RSS feed failed: ${feed.name}`);
    return { success: false, inserted: 0, name: feed.name };
  }
}

async function fetchAllNews() {
  if (isFetching) return { started: false, reason: 'already-running' };
  isFetching = true;
  lastAttemptAt = new Date().toISOString();
  setSetting.run('last_attempt_at', lastAttemptAt);
  lastInserted = 0;
  successfulFeeds = 0;
  failedFeeds = 0;

  try {
    for (const feed of feeds.filter((item) => item.enabled)) {
      const result = await fetchFeed(feed);
      if (result.success) successfulFeeds++;
      else failedFeeds++;
      lastInserted += result.inserted;
    }

    setSetting.run('successful_feeds', String(successfulFeeds));
    setSetting.run('failed_feeds', String(failedFeeds));
    if (successfulFeeds > 0) {
      lastRefreshAt = new Date().toISOString();
      setSetting.run('last_refresh_at', lastRefreshAt);
    }
    return { started: true, inserted: lastInserted, successfulFeeds, failedFeeds };
  } finally {
    isFetching = false;
  }
}

function getFetchStatus() {
  loadStatus();
  return {
    isFetching,
    lastRefresh: lastRefreshAt,
    lastAttempt: lastAttemptAt,
    successfulFeeds,
    failedFeeds,
  };
}

function cleanupOldNews() {
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const result = db.prepare(`
    DELETE FROM articles
    WHERE published_at < ?
      AND id NOT IN (SELECT article_id FROM bookmarks)
  `).run(cutoff);
  setSetting.run('last_cleanup_at', new Date().toISOString());
  return result.changes;
}

loadStatus();

module.exports = { fetchAllNews, fetchFeed, getFetchStatus, cleanupOldNews };
