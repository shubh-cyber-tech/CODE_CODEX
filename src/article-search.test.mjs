import test from 'node:test';
import assert from 'node:assert/strict';
import { openNewsDatabase } from './news-collector.mjs';
import { searchArticles, articlesCsv } from './article-search.mjs';

test('searches, filters and pages recent articles', () => {
  const db = openNewsDatabase(':memory:');
  const now = new Date('2026-12-27T12:00:00Z');
  try {
    const insert = db.prepare('INSERT INTO news_articles VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (let i = 0; i < 30; i++) insert.run('https://example.com/' + i, 'Science ' + i, 'Example', 'https://example.com/feed', now.toISOString(), now.toISOString(), now.toISOString());
    const result = searchArticles(db, new URLSearchParams({ q: 'science', source: 'Example', page: '2' }), now);
    assert.equal(result.total, 30);
    assert.equal(result.rows.length, 5);
    assert.equal(result.page, 2);
    assert.equal(searchArticles(db, new URLSearchParams({ q: 'missing' }), now).total, 0);
    assert.equal(searchArticles(db, new URLSearchParams({ q: 'science' }), now, true).rows.length, 30);
  } finally { db.close(); }
});

test('CSV quotes fields and handles spreadsheet formula prefixes', () => {
  const csv = articlesCsv([{ title: '=1+1,"x"', url: 'https://example.com', source: 'Test', published_at: 'today' }]);
  assert.ok(csv.includes('"' + "'" + '=1+1,""x"""'));
});
