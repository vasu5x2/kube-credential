import fs from 'fs';
import path from 'path';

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

export function getIssuedById(id: string): { id: string; timestamp: string; worker: string } | undefined {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const data = JSON.parse(raw);
  const found = data.byId?.[id];
  if (!found) return undefined;
  return { id: found.id, timestamp: found.timestamp, worker: found.worker };
}
