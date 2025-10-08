import request from 'supertest';
import express from 'express';
import { z } from 'zod';
import path from 'path';
import fs from 'fs';
import { issue } from '../src/store';

// Create an ephemeral app instance using the same handlers as in src/index.ts
const app = express();
app.use(express.json());

const CredentialSchema = z.object({ id: z.string().min(1) }).passthrough();

app.post('/issue', (req, res) => {
  const parse = CredentialSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: 'invalid credential' });
  const { created, record } = issue(parse.data, 'test-worker');
  if (created) return res.status(201).json({ status: 'issued', worker: record.worker, id: record.id });
  return res.status(200).json({ status: 'exists', id: record.id });
});

describe('Issuance API', () => {
  beforeAll(() => {
    const dir = path.join(process.cwd(), 'tmp-test-data-issuance');
    process.env.DATA_DIR = dir;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
  it('issues a new credential', async () => {
    const res = await request(app)
      .post('/issue')
      .send({ id: 'abc', name: 'Alice' })
      .expect(201);
    expect(res.body.status).toBe('issued');
    expect(res.body.worker).toBe('test-worker');
  });

  it('returns exists for duplicate credential', async () => {
    await request(app).post('/issue').send({ id: 'dup', name: 'Bob' }).expect(201);
    const res = await request(app).post('/issue').send({ id: 'dup', name: 'Bob' }).expect(200);
    expect(res.body.status).toBe('exists');
  });
});
