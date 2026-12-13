const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanText, validArticleUrl, toUtcIso } = require('../utils/news.utils');

test('cleanText removes markup and normalizes whitespace', () => {
  assert.equal(cleanText('<p>Reliance   announces <b>results</b></p>'), 'Reliance announces results');
});

test('validArticleUrl accepts HTTP and removes tracking parameters', () => {
  const url = validArticleUrl('https://example.com/story?utm_source=x&id=42');
  assert.equal(url, 'https://example.com/story?id=42');
  assert.equal(validArticleUrl('javascript:alert(1)'), null);
});

test('toUtcIso converts publication dates', () => {
  assert.equal(toUtcIso('2026-12-13T07:16:08Z'), '2026-12-13T07:16:08.000Z');
  assert.equal(toUtcIso('not a date'), null);
});
