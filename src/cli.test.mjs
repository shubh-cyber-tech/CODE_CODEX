import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('CLI generates documents and persists the indexed fixture', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'agent-cli-'));
  try {
    const output = path.join(temp, 'docs');
    const database = path.join(temp, 'agent.sqlite');
    const result = spawnSync(process.execPath, ['codebase-agent.mjs', 'fixtures/sample-app', '--output', output, '--database', database], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const records = JSON.parse(await readFile(path.join(output, 'inventory.json'), 'utf8'));
    assert.ok(records.find(r => r.path === 'app.js').symbols.includes('greet'));
    assert.ok(records.find(r => r.path === 'helper.py').symbols.includes('file_name'));
    assert.match(await readFile(path.join(output, 'ONBOARDING.md'), 'utf8'), /sample-app/);
    const db = new DatabaseSync(database);
    try {
      assert.equal(db.prepare('SELECT count(*) AS n FROM runs').get().n, 1);
      assert.equal(db.prepare('SELECT count(*) AS n FROM files').get().n, records.length);
    } finally { db.close(); }
  } finally { await rm(temp, { recursive: true, force: true }); }
});

test('CLI reports an invalid repository', () => {
  const result = spawnSync(process.execPath, ['codebase-agent.mjs', 'missing-repository', '--output', 'generated'], { cwd: root, encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.ok(result.stderr.length);
});

test('AI mode reports a missing API key without making a request', () => {
  const result = spawnSync(process.execPath, ['codebase-agent.mjs', 'fixtures/sample-app', '--output', 'generated', '--ai'], {
    cwd: root, encoding: 'utf8', env: { ...process.env, OPENAI_API_KEY: '' },
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /OPENAI_API_KEY is required/);
});
