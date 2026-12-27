import test from 'node:test';
import assert from 'node:assert/strict';
import { openNewsDatabase } from './news-collector.mjs';
import { recentArticles, localBriefing, aiBriefing, validateSections, renderBriefing, saveBriefing } from './news-briefing.mjs';

const now = new Date('2026-12-27T12:00:00Z');
const articles = [{ id: 0, title: 'Example headline', source: 'Example', url: 'https://example.com/story', published_at: '2026-12-27T10:00:00.000Z' }];

test('local briefing links to stored articles', () => {
  const markdown = renderBriefing(localBriefing(articles), articles, now);
  assert.match(markdown, /https:\/\/example.com\/story/);
  assert.match(markdown, /Example headline/);
});

test('AI sections are checked against available article IDs', async () => {
  const client = { responses: { create: async () => ({ output_text: JSON.stringify({
    sections: [{ heading: 'Topic', summary: 'Headline summary', articleIds: [0] }],
  }) }) } };
  assert.equal((await aiBriefing(articles, 'test-model', client))[0].heading, 'Topic');
  assert.throws(() => validateSections([{ heading: 'Topic', summary: '', articleIds: [42] }], articles));
});

test('briefings are stored and empty databases are handled', () => {
  const db = openNewsDatabase(':memory:');
  try {
    assert.deepEqual(recentArticles(db, now), []);
    saveBriefing(db, now, 'local', renderBriefing([], [], now));
    assert.equal(db.prepare('SELECT mode FROM news_briefings').get().mode, 'local');
  } finally { db.close(); }
});
