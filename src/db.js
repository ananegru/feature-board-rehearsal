import { DatabaseSync } from 'node:sqlite';

export const STATUSES = ['Open', 'Planned', 'In progress', 'Shipped', 'Declined'];

export function openDb(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS ideas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Open',
      votes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS votes (
      idea_id INTEGER NOT NULL REFERENCES ideas(id),
      voter_token TEXT NOT NULL,
      UNIQUE (idea_id, voter_token)
    );
  `);
  return db;
}
