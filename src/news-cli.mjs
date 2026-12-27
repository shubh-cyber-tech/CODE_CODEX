import { openNewsDatabase, collectNews } from './news-collector.mjs';

const command = process.argv[2] || 'collect';
const filename = process.argv[3] || 'data/news.sqlite';
if (!['collect', 'list'].includes(command)) {
  console.error('Usage: node src/news-cli.mjs collect|list [database-file]');
  process.exitCode = 1;
} else {
  const db = openNewsDatabase(filename);
  try {
    if (command === 'collect') {
      const results = await collectNews(db);
      for (const { source, articles, error } of results) {
        console.log(`${source.name}: ${error ? 'FAILED — ' + error : articles.length + ' qualifying articles'}`);
      }
      if (results.some(r => r.error)) process.exitCode = 1;
    } else {
      const end = new Date();
      const start = new Date(end.getTime() - 86400000);
      const rows = db.prepare(`SELECT source, title, url, published_at FROM news_articles
        WHERE published_at >= ? AND published_at <= ? ORDER BY published_at DESC`)
        .all(start.toISOString(), end.toISOString());
      console.log(JSON.stringify(rows, null, 2));
    }
  } finally { db.close(); }
}
