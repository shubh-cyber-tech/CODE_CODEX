import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { openNewsDatabase } from './news-collector.mjs';
import { recentArticles, localBriefing, aiBriefing, renderBriefing, saveBriefing } from './news-briefing.mjs';

const ai = process.argv.includes('--ai');
const db = openNewsDatabase('data/news.sqlite');
try {
  const now = new Date();
  const articles = recentArticles(db, now);
  const sections = ai && articles.length ? await aiBriefing(articles, process.env.OPENAI_MODEL || 'gpt-4o-mini') : localBriefing(articles);
  const markdown = renderBriefing(sections, articles, now);
  await mkdir('generated', { recursive: true });
  await writeFile(path.join('generated', 'NEWS_BRIEFING.md'), markdown, 'utf8');
  const id = saveBriefing(db, now, ai && articles.length ? 'ai' : 'local', markdown);
  console.log(`Saved briefing ${id} to generated/NEWS_BRIEFING.md`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally { db.close(); }
