import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { openNewsDatabase } from './news-collector.mjs';
import { runPipeline } from './news-pipeline.mjs';

test('pipeline writes a briefing and records completion', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'news-pipeline-'));
  const db = openNewsDatabase(':memory:');
  try {
    const output = path.join(dir, 'brief.md');
    const result = await runPipeline(db, { output, collect: async () => [{ source: { name: 'Example' }, error: null }] });
    assert.equal(result.status, 'completed');
    assert.match(await readFile(output, 'utf8'), /News briefing/);
    assert.equal(db.prepare('SELECT status FROM pipeline_runs').get().status, 'completed');
    assert.equal(db.prepare('SELECT count(*) AS n FROM news_briefings').get().n, 1);
  } finally { db.close(); await rm(dir, { recursive: true, force: true }); }
});

test('pipeline records failure when all feeds fail', async () => {
  const db = openNewsDatabase(':memory:');
  try {
    await assert.rejects(runPipeline(db, { collect: async () => [{ source: { name: 'Example' }, error: 'offline' }] }), /All news sources failed/);
    assert.equal(db.prepare('SELECT status FROM pipeline_runs').get().status, 'failed');
  } finally { db.close(); }
});
