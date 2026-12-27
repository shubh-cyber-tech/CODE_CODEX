import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { extract, inventory, render } from './codebase-agent.mjs';

test('extracts declarations and imports', () => {
  const result = extract("import { readFile } from 'node:fs/promises';\nexport function run() {}\nexport class App {}", '.mjs');
  assert.deepEqual(result.symbols, ['run', 'App']);
  assert.deepEqual(result.imports, ['node:fs/promises']);
});

test('indexes files, respects limits and excludes generated output', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'codebase-agent-'));
  try {
    const output = path.join(root, 'generated');
    await mkdir(output);
    await writeFile(path.join(output, 'old.md'), 'old');
    await writeFile(path.join(root, 'a.py'), 'def run(): pass\n');
    await writeFile(path.join(root, 'b.py'), 'class App: pass\n');
    const records = await inventory(root, output, 1);
    assert.equal(records.length, 1);
    assert.equal(records[0].path, 'a.py');
    assert.deepEqual(records[0].symbols, ['run']);
    assert.equal((await inventory(root, output)).length, 2);
    assert.match(render(root, records), /a\.py/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
