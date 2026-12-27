const PAGE_SIZE = 25;

export function searchArticles(db, params = new URLSearchParams(), now = new Date(), exportAll = false) {
  const q = (params.get('q') || '').trim().slice(0, 200);
  const source = (params.get('source') || '').trim().slice(0, 100);
  const requested = Number(params.get('page') || 1);
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  const start = new Date(now.getTime() - 86400000).toISOString();
  const end = now.toISOString();
  const where = `published_at >= ? AND published_at <= ?
    AND (? = '' OR instr(lower(title), lower(?)) > 0)
    AND (? = '' OR source = ?)`;
  const args = [start, end, q, q, source, source];
  const total = db.prepare(`SELECT count(*) AS n FROM news_articles WHERE ${where}`).get(...args).n;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = db.prepare(`SELECT title, url, source, published_at FROM news_articles
    WHERE ${where} ORDER BY published_at DESC, url LIMIT ? OFFSET ?`)
    .all(...args, exportAll ? -1 : PAGE_SIZE, exportAll ? 0 : (current - 1) * PAGE_SIZE);
  const sources = db.prepare('SELECT DISTINCT source FROM news_articles WHERE published_at >= ? AND published_at <= ? ORDER BY source')
    .all(start, end).map(r => r.source);
  return { rows, total, page: current, pages, sources, q, source };
}

export function articlesCsv(rows) {
  const cell = value => {
    let text = String(value ?? '');
    if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  return ['title,url,source,published_at', ...rows.map(r =>
    [r.title, r.url, r.source, r.published_at].map(cell).join(','))].join('\r\n') + '\r\n';
}
