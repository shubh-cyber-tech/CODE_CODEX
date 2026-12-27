import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSource } from './parser.mjs';

test('loads the JavaScript grammar', async () => {
  const result = await parseSource("import x from './x.js';\nexport function run() {}\nclass App {}", '.js');
  assert.deepEqual(result.symbols, ['run', 'App']);
  assert.deepEqual(result.imports, ['./x.js']);
});

test('loads the Python grammar', async () => {
  const result = await parseSource('from pathlib import Path\nimport os\nclass App:\n    def run(self): pass\n', '.py');
  assert.deepEqual(result.symbols, ['App', 'run']);
  assert.deepEqual(result.imports, ['os', 'pathlib']);
});
