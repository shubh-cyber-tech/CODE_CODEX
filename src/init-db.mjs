import { openDatabase } from './database.mjs';
import path from 'node:path';

const filename = path.resolve(process.argv[2] || 'data/agent.sqlite');
const db = openDatabase(filename);
db.close();
console.log(`Database initialized at ${filename}`);
