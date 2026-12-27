import Parser from 'rss-parser';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export const SOURCES = [
  { name: 'BBC News', feed: 'https://feeds.bbci.co.uk/news/world/rss.xml', hosts: ['bbc.co.uk', 'bbc.com'] },
  { name: 'The Guardian', feed: 'https://www.theguardian.com/world/rss', hosts: ['theguardian.com'] },
  { name: 'NPR', feed: 'https://feeds.npr.org/1004/rss.xml', hosts: ['npr.org'] },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const parser = new Parser({ timeout: 20000 });

export function normalizeArticle(item, source, now) {
  const title = typeof item.title === 'string' ? item.title.trim() : '';
  const rawDate = item.pubDate || item['dc:date'] || item.date;
  const published = Date.parse(rawDate || '');
  const time = now.getTime();
  if (!title || !Number.isFinite(published) || published < time - DAY_MS || published > time) return null;
  let url;
  try { url = new URL(item.link); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  if (!source.hosts.some(host => url.hostname === host || url.hostname.endsWith('.' + host))) return null;
  if (/\.(?:xml|rss)$/i.test(url.pathname) || url.pathname === '/') return null;
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith('utm_') || ['at_medium', 'at_campaign'].includes(key.toLowerCase())) url.searchParams.delete(key);
  }
  return { title, url: url.href, source: source.name, feedUrl: source.feed,
    publishedAt: new Date(published).toISOString(), fetchedAt: now.toISOString() };
}

export async function collectSource(source, now, fetchFeed = fetch) {
  const response = await fetchFeed(source.feed, { signal: AbortSignal.timeout(20000), headers: { Accept: 'application/rss+xml, application/xml, text/xml' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  if (xml.length > 5_000_000) throw new Error('Feed exceeds the size limit.');
  const feed = await parser.parseString(xml);
  const articles = feed.items.map(item => normalizeArticle(item, source, now)).filter(Boolean);
  return [...new Map(articles.map(article => [article.url, article])).values()];
}

export function openNewsDatabase(filename) {
  if (filename !== ':memory:') mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS news_articles (
      url TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      source TEXT NOT NULL,
      feed_url TEXT NOT NULL,
      published_at TEXT NOT NULL,
      first_fetched_at TEXT NOT NULL,
      last_fetched_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS news_published_idx ON news_articles(published_at);
    CREATE TABLE IF NOT EXISTS news_collection_runs (
      id INTEGER PRIMARY KEY,
      collected_at TEXT NOT NULL,
      source TEXT NOT NULL,
      article_count INTEGER NOT NULL,
      error TEXT
    );
  `);
  return db;
}

export function saveSourceResult(db, source, now, articles, error = null) {
  db.exec('BEGIN');
  try {
    const upsert = db.prepare(`INSERT INTO news_articles
      (url, title, source, feed_url, published_at, first_fetched_at, last_fetched_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(url) DO UPDATE SET title=excluded.title, published_at=excluded.published_at,
        last_fetched_at=excluded.last_fetched_at`);
    for (const a of articles) upsert.run(a.url, a.title, a.source, a.feedUrl, a.publishedAt, a.fetchedAt, a.fetchedAt);
    db.prepare('INSERT INTO news_collection_runs (collected_at, source, article_count, error) VALUES (?, ?, ?, ?)')
      .run(now.toISOString(), source.name, articles.length, error);
    db.exec('COMMIT');
  } catch (failure) {
    db.exec('ROLLBACK');
    throw failure;
  }
}

export async function collectNews(db, { sources = SOURCES, now = new Date(), fetchFeed = fetch } = {}) {
  const results = await Promise.all(sources.map(async source => {
    try { return { source, articles: await collectSource(source, now, fetchFeed), error: null }; }
    catch (error) { return { source, articles: [], error: String(error.message || error) }; }
  }));
  for (const result of results) saveSourceResult(db, result.source, now, result.articles, result.error);
  return results;
}
