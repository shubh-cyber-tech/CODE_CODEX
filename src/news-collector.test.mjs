import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeArticle, collectNews, openNewsDatabase } from './news-collector.mjs';

const source = { name: 'Example', feed: 'https://example.com/feed', hosts: ['example.com'] };
const now = new Date('2026-12-27T12:00:00Z');
const item = { title: 'Story', link: 'https://example.com/story?utm_source=rss#top', pubDate: 'Sun, 27 Dec 2026 10:00:00 GMT' };

test('normalizes direct URLs and UTC publication dates', () => {
  const article = normalizeArticle(item, source, now);
  assert.equal(article.url, 'https://example.com/story');
  assert.equal(article.publishedAt, '2026-12-27T10:00:00.000Z');
  assert.equal(article.fetchedAt, now.toISOString());
});

test('enforces the rolling 24-hour window and rejects incomplete items', () => {
  assert.ok(normalizeArticle({ ...item, pubDate: '2026-12-26T12:00:00Z' }, source, now));
  for (const changes of [
    { pubDate: '2026-12-26T11:59:59Z' }, { pubDate: '2026-12-27T12:00:01Z' },
    { pubDate: 'invalid' }, { pubDate: '' }, { title: '' },
    { link: 'https://example.com/feed.xml' }, { link: 'https://other.example/story' },
    { link: 'ftp://example.com/story' },
  ]) assert.equal(normalizeArticle({ ...item, ...changes }, source, now), null);
});

test('collects, deduplicates, persists and records source failures', async () => {
  const xml = `<?xml version="1.0"?><rss version="2.0"><channel><title>Example</title>
    <link>https://example.com</link><description>News</description>
    ${[1, 2].map(() => '<item><title>Story</title><link>https://example.com/story</link><pubDate>Sun, 27 Dec 2026 10:00:00 GMT</pubDate></item>').join('')}
    <item><title>Old</title><link>https://example.com/old</link><pubDate>Fri, 25 Dec 2026 10:00:00 GMT</pubDate></item>
    </channel></rss>`;
  const db = openNewsDatabase(':memory:');
  try {
    const bad = { ...source, name: 'Unavailable', feed: 'https://example.com/bad' };
    const fetchFeed = async url => url.endsWith('/bad') ? new Response('', { status: 503 }) : new Response(xml);
    const results = await collectNews(db, { sources: [source, bad], now, fetchFeed });
    assert.equal(results[0].articles.length, 1);
    assert.match(results[1].error, /503/);
    await collectNews(db, { sources: [source], now, fetchFeed });
    assert.equal(db.prepare('SELECT count(*) AS n FROM news_articles').get().n, 1);
    assert.equal(db.prepare('SELECT count(*) AS n FROM news_collection_runs').get().n, 3);
    assert.equal(db.prepare('SELECT url FROM news_articles').get().url, 'https://example.com/story');
  } finally { db.close(); }
});

test('records malformed feeds without aborting other sources', async () => {
  const db = openNewsDatabase(':memory:');
  try {
    const [result] = await collectNews(db, { sources: [source], now, fetchFeed: async () => new Response('<not-xml') });
    assert.ok(result.error);
    assert.equal(db.prepare('SELECT count(*) AS n FROM news_articles').get().n, 0);
  } finally { db.close(); }
});
