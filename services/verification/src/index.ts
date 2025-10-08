import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import { z } from 'zod';
import { getIssuedById } from './store';
import cors from 'cors';

const PORT = Number(process.env.PORT || 4002);

function getWorkerId(): string {
  const host = process.env.HOSTNAME || 'local';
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

app.post('/verify', async (req, res) => {
  const parse = CredentialSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'invalid credential', details: parse.error.flatten() });
  }
  const worker = getWorkerId();
  const issuanceUrl = process.env.ISSUANCE_API_URL;
  try {
    if (issuanceUrl) {
      const r = await fetch(`${issuanceUrl}/issued/${encodeURIComponent(parse.data.id)}`);
      if (r.status === 404) {
        return res.status(404).json({ valid: false, message: 'credential not found' });
      }
      if (!r.ok) {
        return res.status(502).json({ valid: false, message: 'upstream error' });
      }
      const data = await r.json();
      return res.json({ valid: true, id: data.id, worker: data.worker, timestamp: data.timestamp, verifiedBy: worker });
    } else {
      const found = getIssuedById(parse.data.id);
      if (!found) {
        return res.status(404).json({ valid: false, message: 'credential not found' });
      }
      return res.json({ valid: true, id: found.id, worker: found.worker, timestamp: found.timestamp, verifiedBy: worker });
    }
  } catch (e) {
    return res.status(500).json({ valid: false, message: 'verification error' });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Verification service listening on :${PORT}`);
});
