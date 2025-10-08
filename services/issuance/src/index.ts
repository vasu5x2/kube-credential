import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import { z } from 'zod';
import { issue, getIssued } from './store';
import cors from 'cors';

const PORT = Number(process.env.PORT || 4001);

function getWorkerId(): string {
  const host = process.env.HOSTNAME || 'local';
  // Keep simple: use the hostname as worker id
  return host;
}

const app = express();
const allowedOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const CredentialSchema = z.object({
  id: z.string().min(1),
}).passthrough();

app.get('/healthz', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/issue', async (req, res) => {
  const parse = CredentialSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'invalid credential', details: parse.error.flatten() });
  }
  const worker = getWorkerId();
  const result = await Promise.resolve(issue(parse.data, worker) as any);
  const { created, record } = result;
  if (created) {
    return res.status(201).json({
      status: 'issued',
      worker: record.worker,
      message: `credential issued by ${record.worker}`,
      timestamp: record.timestamp,
      id: record.id,
    });
  }
  return res.status(200).json({ status: 'exists', message: 'credential already issued', id: record.id });
});

// Optional helper to check existence directly by id
app.get('/issued/:id', async (req, res) => {
  const found = await Promise.resolve(getIssued(req.params.id) as any);
  if (!found) return res.status(404).json({ exists: false });
  return res.json({ exists: true, id: found.id, timestamp: found.timestamp, worker: found.worker });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Issuance service listening on :${PORT}`);
});
