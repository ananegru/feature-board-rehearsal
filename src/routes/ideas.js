import { randomUUID } from 'node:crypto';
import { Router } from 'express';

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function voterToken(req, res) {
  const match = /(?:^|;\s*)voter_token=([^;]+)/.exec(req.headers.cookie ?? '');
  if (match) return match[1];
  const token = randomUUID();
  res.cookie('voter_token', token, { httpOnly: true, sameSite: 'lax', maxAge: ONE_YEAR_MS });
  return token;
}

export function ideasRouter(db) {
  const router = Router();
  const findIdea = db.prepare('SELECT * FROM ideas WHERE id = ?');

  router.get('/', (_req, res) => {
    res.json(db.prepare('SELECT * FROM ideas ORDER BY id').all());
  });

  router.post('/', (req, res) => {
    const { title, description = '' } = req.body ?? {};
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title is required' });
    }
    if (typeof description !== 'string') {
      return res.status(400).json({ error: 'description must be a string' });
    }
    const { lastInsertRowid } = db
      .prepare('INSERT INTO ideas (title, description, created_at) VALUES (?, ?, ?)')
      .run(title.trim(), description.trim(), new Date().toISOString());
    res.status(201).json(findIdea.get(lastInsertRowid));
  });

  router.post('/:id/vote', (req, res) => {
    const idea = findIdea.get(Number(req.params.id));
    if (!idea) return res.status(404).json({ error: 'Idea not found' });

    const token = voterToken(req, res);
    const { changes } = db
      .prepare('INSERT OR IGNORE INTO votes (idea_id, voter_token) VALUES (?, ?)')
      .run(idea.id, token);
    if (changes) db.prepare('UPDATE ideas SET votes = votes + 1 WHERE id = ?').run(idea.id);
    res.json(findIdea.get(idea.id));
  });

  return router;
}
