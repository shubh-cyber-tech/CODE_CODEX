import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase, saveInventory } from './database.mjs';

test('persists a run and its file metadata', () => {
  const db = openDatabase(':memory:');
  try {
    saveInventory(db, 'sample', [{ path: 'app.js', lines: 3, symbols: ['run'], imports: ['lib'] }]);
    assert.equal(db.prepare('SELECT count(*) AS n FROM runs').get().n, 1);
    assert.equal(db.prepare('SELECT name FROM symbols').get().name, 'run');
    assert.equal(db.prepare('SELECT specifier FROM imports').get().specifier, 'lib');
  } finally { db.close(); }
});

test('rolls back a duplicate file in a run', () => {
  const db = openDatabase(':memory:');
  try {
    const file = { path: 'app.js', lines: 1, symbols: [], imports: [] };
    assert.throws(() => saveInventory(db, 'sample', [file, file]));
    assert.equal(db.prepare('SELECT count(*) AS n FROM runs').get().n, 0);
  } finally { db.close(); }
});
