import { createServer } from 'node:http';
import { openNewsDatabase } from './news-collector.mjs';
import { searchArticles, articlesCsv } from './article-search.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

export function dashboardData(db, now = new Date(), params = new URLSearchParams()) {
  const hasTable = name => Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name));
  const search = searchArticles(db, params, now);
  return {
    articles: search.rows,
    search,
    briefing: hasTable('news_briefings') ? db.prepare('SELECT created_at, mode, markdown FROM news_briefings ORDER BY id DESC LIMIT 1').get() : null,
    runs: hasTable('pipeline_runs') ? db.prepare('SELECT started_at, status, detail FROM pipeline_runs ORDER BY id DESC LIMIT 10').all() : [],
    updated: now.toISOString(),
  };
}

function articleLink(article) {
  let url;
  try { url = new URL(article.url); } catch { return escapeHtml(article.title); }
  if (!['https:', 'http:'].includes(url.protocol)) return escapeHtml(article.title);
  return `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(article.title)}</a>`;
}

export function renderDashboard(data) {
  const search = data.search;
  const query = (page = 1) => new URLSearchParams({ q: search.q, source: search.source, page: String(page) }).toString();
  const options = search.sources.map(s => `<option value="${escapeHtml(s)}"${s === search.source ? ' selected' : ''}>${escapeHtml(s)}</option>`).join('');
  const articles = data.articles.map(a => `<li>${articleLink(a)}<small>${escapeHtml(a.source)} · ${escapeHtml(a.published_at)}</small></li>`).join('');
  const runs = data.runs.map(r => `<li>${escapeHtml(r.started_at)} · ${escapeHtml(r.status)} ${escapeHtml(r.detail)}</li>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>News dashboard</title><style>
body{font:16px/1.5 system-ui,sans-serif;background:#f2f5f8;color:#182637;margin:0}
main{max-width:1100px;margin:auto;padding:24px}h1,h2{line-height:1.2}section{background:white;border:1px solid #d8e0e8;border-radius:12px;padding:20px;margin:16px 0}
a{color:#1856a0}li{margin:12px 0}small{display:block;color:#526477}pre{white-space:pre-wrap;overflow-wrap:anywhere}header p{color:#526477}
</style></head><body><main><header><h1>News dashboard</h1><p>Last 24 hours · Viewed ${escapeHtml(data.updated)} · <a href="/">Refresh</a></p></header>
<section><h2>Recent articles (${search.total})</h2>
<form method="get" action="/"><label>Search headlines <input name="q" maxlength="200" value="${escapeHtml(search.q)}"></label>
<label> Source <select name="source"><option value="">All sources</option>${options}</select></label> <button>Filter</button> <a href="/">Clear</a></form>
<p><a href="/articles.csv?${escapeHtml(query())}">Export filtered CSV</a></p>
${articles ? '<ul>' + articles + '</ul>' : '<p>No matching recent articles.</p>'}
<nav>${search.page > 1 ? `<a href="/?${escapeHtml(query(search.page - 1))}">Previous</a> · ` : ''}Page ${search.page} of ${search.pages}
${search.page < search.pages ? ` · <a href="/?${escapeHtml(query(search.page + 1))}">Next</a>` : ''}</nav></section>
<section><h2>Latest briefing</h2>${data.briefing ? `<p>${escapeHtml(data.briefing.created_at)} · ${escapeHtml(data.briefing.mode)}</p><pre>${escapeHtml(data.briefing.markdown)}</pre>` : '<p>No briefing yet.</p>'}</section>
<section><h2>Pipeline history</h2>${runs ? '<ul>' + runs + '</ul>' : '<p>No pipeline runs yet.</p>'}</section>
</main></body></html>`;
}

export function createDashboardServer(db) {
  return createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method !== 'GET' || !['/', '/articles.csv'].includes(url.pathname)) { res.writeHead(404).end('Not found'); return; }
    try {
      if (url.pathname === '/articles.csv') {
        const result = searchArticles(db, url.searchParams, new Date(), true);
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="news-articles.csv"' });
        res.end(articlesCsv(result.rows));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(renderDashboard(dashboardData(db, new Date(), url.searchParams)));
    } catch {
      res.end('Unable to load dashboard data.');
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = openNewsDatabase('data/news.sqlite');
  const port = Number(process.env.PORT || 3000);
  const server = createDashboardServer(db);
  server.listen(port, '127.0.0.1', () => console.log(`Dashboard running at http://127.0.0.1:${port}`));
  const stop = () => server.close(() => { db.close(); });
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
}
