import express from 'express';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { ideasRouter } from './routes/ideas.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

export function createApp({ db = openDb() } = {}) {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/ideas', ideasRouter(db));

  app.use(express.static(publicDir));
  return app;
}
