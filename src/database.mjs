import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export function openDatabase(filename) {
  if (filename !== ':memory:') mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS runs (
      id INTEGER PRIMARY KEY,
      repository TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY,
      run_id INTEGER NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
      path TEXT NOT NULL,
      lines INTEGER NOT NULL,
      UNIQUE(run_id, path)
    );
    CREATE TABLE IF NOT EXISTS symbols (
      file_id INTEGER NOT NULL REFERENCES files(id) ON DELETE CASCADE,
      name TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS imports (
      file_id INTEGER NOT NULL REFERENCES files(id) ON DELETE CASCADE,
      specifier TEXT NOT NULL
    );
  `);
  return db;
}

export function saveInventory(db, repository, records) {
  db.exec('BEGIN');
  try {
    const run = db.prepare('INSERT INTO runs (repository) VALUES (?)').run(repository);
    const addFile = db.prepare('INSERT INTO files (run_id, path, lines) VALUES (?, ?, ?)');
    const addSymbol = db.prepare('INSERT INTO symbols (file_id, name) VALUES (?, ?)');
    const addImport = db.prepare('INSERT INTO imports (file_id, specifier) VALUES (?, ?)');
    for (const record of records) {
      const file = addFile.run(run.lastInsertRowid, record.path, record.lines);
      for (const symbol of record.symbols) addSymbol.run(file.lastInsertRowid, symbol);
      for (const specifier of record.imports) addImport.run(file.lastInsertRowid, specifier);
    }
    db.exec('COMMIT');
    return run.lastInsertRowid;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
