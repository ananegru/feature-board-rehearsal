import { mkdirSync } from 'node:fs';
import { createApp } from './app.js';
import { openDb } from './db.js';

const port = Number(process.env.PORT) || 3000;
const dbPath = process.env.DB_PATH || 'data/feature-board.db';
if (dbPath === 'data/feature-board.db') mkdirSync('data', { recursive: true });

createApp({ db: openDb(dbPath) }).listen(port, () => {
  console.log(`Feature Board running at http://localhost:${port}`);
});
