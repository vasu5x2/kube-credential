import fs from 'fs';
import path from 'path';
import { Credential, IssuedRecord } from './types';

// Storage provider selection: 'fs' (default) or 'postgres'
const PROVIDER = (process.env.DATA_PROVIDER || 'fs').toLowerCase();

// -------------------- FS provider (default) --------------------
const DATA_DIR = process.env.DATA_DIR || '/data';
const DATA_FILE = process.env.DATA_FILE || path.join(DATA_DIR, 'issued.json');

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ byId: {} }, null, 2));
  }
}

function readAll(): { byId: Record<string, IssuedRecord> } {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    return JSON.parse(raw);
  } catch {
    return { byId: {} };
  }
}

function writeAll(data: { byId: Record<string, IssuedRecord> }) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// -------------------- Postgres provider --------------------
import { Pool } from 'pg';
let pgPool: Pool | undefined;
async function initPg() {
  if (pgPool) return;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required for postgres provider');
  pgPool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } });
  await pgPool.query(`
    CREATE TABLE IF NOT EXISTS issued (
      id TEXT PRIMARY KEY,
      credential JSONB NOT NULL,
      timestamp TIMESTAMPTZ NOT NULL,
      worker TEXT NOT NULL
    )
  `);
}

export function getIssued(id: string): IssuedRecord | undefined | Promise<IssuedRecord | undefined> {
  if (PROVIDER === 'postgres') {
    return (async () => {
      await initPg();
      const res = await pgPool!.query('SELECT id, credential, timestamp, worker FROM issued WHERE id = $1', [id]);
      if (res.rowCount === 0) return undefined;
      const row = res.rows[0];
      return {
        id: row.id,
        credential: row.credential,
        timestamp: row.timestamp instanceof Date ? row.timestamp.toISOString() : row.timestamp,
        worker: row.worker,
      } satisfies IssuedRecord;
    })();
  }
  const data = readAll();
  return data.byId[id];
}

export function issue(credential: Credential, worker: string): { created: boolean; record: IssuedRecord } | Promise<{ created: boolean; record: IssuedRecord }> {
  if (PROVIDER === 'postgres') {
    return (async () => {
      await initPg();
      const nowIso = new Date().toISOString();
      const insert = await pgPool!.query(
        'INSERT INTO issued (id, credential, timestamp, worker) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING RETURNING id, credential, timestamp, worker',
        [credential.id, credential as any, nowIso, worker]
      );
      if (insert.rowCount > 0) {
        const row = insert.rows[0];
        const rec: IssuedRecord = {
          id: row.id,
          credential: row.credential,
          timestamp: row.timestamp instanceof Date ? row.timestamp.toISOString() : row.timestamp,
          worker: row.worker,
        };
        return { created: true, record: rec };
      }
      const found = await pgPool!.query('SELECT id, credential, timestamp, worker FROM issued WHERE id = $1', [credential.id]);
      const row = found.rows[0];
      const rec: IssuedRecord = {
        id: row.id,
        credential: row.credential,
        timestamp: row.timestamp instanceof Date ? row.timestamp.toISOString() : row.timestamp,
        worker: row.worker,
      };
      return { created: false, record: rec };
    })();
  }
  const data = readAll();
  const existing = data.byId[credential.id];
  if (existing) {
    return { created: false, record: existing };
  }
  const record: IssuedRecord = {
    id: credential.id,
    credential,
    timestamp: new Date().toISOString(),
    worker,
  };
  data.byId[credential.id] = record;
  writeAll(data);
  return { created: true, record };
}
