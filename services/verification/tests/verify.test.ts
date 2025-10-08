import request from 'supertest';
import express from 'express';
import { z } from 'zod';
import path from 'path';
import fs from 'fs';
import { getIssuedById } from '../src/store';

const app = express();
app.use(express.json());
const CredentialSchema = z.object({ id: z.string().min(1) }).passthrough();

app.post('/verify', (req, res) => {
  const parse = CredentialSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: 'invalid credential' });
  const found = getIssuedById(parse.data.id);
  if (!found) return res.status(404).json({ valid: false });
  return res.json({ valid: true, id: found.id });
});

describe('Verification API', () => {
  beforeAll(() => {
    const dir = path.join(process.cwd(), 'tmp-test-data-verification');
    process.env.DATA_DIR = dir;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
  it('returns not found when missing', async () => {
    const res = await request(app).post('/verify').send({ id: 'nope' }).expect(404);
    expect(res.body.valid).toBe(false);
  });
});
