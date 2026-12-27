import { mkdir, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { collectNews } from './news-collector.mjs';
import { recentArticles, localBriefing, aiBriefing, renderBriefing, saveBriefing } from './news-briefing.mjs';

export async function runPipeline(db, { output = 'generated/NEWS_BRIEFING.md', ai = false,
  collect = collectNews, summarize = aiBriefing, now = new Date() } = {}) {
  db.exec(`CREATE TABLE IF NOT EXISTS pipeline_runs (
    id INTEGER PRIMARY KEY, started_at TEXT NOT NULL, finished_at TEXT,
    status TEXT NOT NULL, detail TEXT
  )`);
  const id = db.prepare("INSERT INTO pipeline_runs (started_at,status) VALUES (?, 'running')").run(now.toISOString()).lastInsertRowid;
  try {
    const results = await collect(db, { now });
    const failures = results.filter(r => r.error);
    if (!results.length || failures.length === results.length) throw new Error('All news sources failed.');
    const articles = recentArticles(db, now);
    let sections = localBriefing(articles), mode = 'local';
    const warnings = failures.map(r => `${r.source.name}: ${r.error}`);
    if (ai && articles.length) {
      try {
        sections = await summarize(articles, process.env.OPENAI_MODEL || 'gpt-4o-mini');
        renderBriefing(sections, articles, now);
        mode = 'ai';
      } catch (error) {
        sections = localBriefing(articles);
        warnings.push(`AI unavailable, using local briefing: ${error.message}`);
      }
    }
    const markdown = renderBriefing(sections, articles, now);
    const destination = path.resolve(output);
    await mkdir(path.dirname(destination), { recursive: true });
    const temporary = destination + '.' + randomUUID() + '.tmp';
    await writeFile(temporary, markdown, 'utf8');
    await rename(temporary, destination);
    saveBriefing(db, now, mode, markdown);
    const status = warnings.length ? 'completed_with_warnings' : 'completed';
    db.prepare('UPDATE pipeline_runs SET finished_at=?, status=?, detail=? WHERE id=?')
      .run(new Date().toISOString(), status, warnings.join('; '), id);
    return { id, status, warnings, output: destination, articles: articles.length };
  } catch (error) {
    db.prepare("UPDATE pipeline_runs SET finished_at=?, status='failed', detail=? WHERE id=?")
      .run(new Date().toISOString(), error.message, id);
    throw error;
  }
}
