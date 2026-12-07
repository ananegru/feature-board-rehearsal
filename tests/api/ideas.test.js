import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../../src/app.js';

test('POST /api/ideas with a title returns 201 and an Open Idea with 0 votes', async () => {
  const res = await request(createApp()).post('/api/ideas').send({ title: 'Dark mode' });
  assert.equal(res.status, 201);
  assert.equal(res.body.title, 'Dark mode');
  assert.equal(res.body.status, 'Open');
  assert.equal(res.body.votes, 0);
});

test('POST /api/ideas without a title returns 400', async () => {
  const res = await request(createApp()).post('/api/ideas').send({ description: 'No title' });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /title/);
});

test('voting twice with the same voter_token cookie counts one Vote', async () => {
  const voter = request.agent(createApp());
  const { body: idea } = await voter.post('/api/ideas').send({ title: 'Export to CSV' });

  await voter.post(`/api/ideas/${idea.id}/vote`).expect(200);
  const res = await voter.post(`/api/ideas/${idea.id}/vote`).expect(200);
  assert.equal(res.body.votes, 1);
});

test('GET /api/ideas returns all Ideas', async () => {
  const app = request(createApp());
  await app.post('/api/ideas').send({ title: 'First' });
  await app.post('/api/ideas').send({ title: 'Second' });

  const res = await app.get('/api/ideas');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.map((idea) => idea.title), ['First', 'Second']);
});
