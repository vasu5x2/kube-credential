import fs from 'fs';
import path from 'path';
import { Credential, IssuedRecord } from './types';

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

export function getIssued(id: string): IssuedRecord | undefined {
  const data = readAll();
  return data.byId[id];
}

export function issue(credential: Credential, worker: string): { created: boolean; record: IssuedRecord } {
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
