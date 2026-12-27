import { openNewsDatabase } from './news-collector.mjs';
import { runPipeline } from './news-pipeline.mjs';
import { setTimeout as delay } from 'node:timers/promises';

const args = process.argv.slice(2);
const repeat = args.includes('--repeat');
const ai = args.includes('--ai');
const intervalIndex = args.indexOf('--minutes');
const minutes = intervalIndex < 0 ? 60 : Number(args[intervalIndex + 1]);
if (!Number.isSafeInteger(minutes) || minutes < 1 || minutes > 1440) {
  console.error('--minutes must be an integer between 1 and 1440.');
  process.exitCode = 1;
} else {
  const db = openNewsDatabase('data/news.sqlite');
  const controller = new AbortController();
  process.once('SIGINT', () => controller.abort());
  process.once('SIGTERM', () => controller.abort());
  try {
    do {
      try { console.log(JSON.stringify(await runPipeline(db, { ai }))); }
      catch (error) {
        console.error(error.message);
        if (!repeat) process.exitCode = 1;
      }
      if (repeat && !controller.signal.aborted) {
        try { await delay(minutes * 60000, undefined, { signal: controller.signal }); }
        catch (error) { if (error.name !== 'AbortError') throw error; }
      }
    } while (repeat && !controller.signal.aborted);
  } finally { db.close(); }
}
