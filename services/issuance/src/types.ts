export interface Credential {
  id: string;
  [k: string]: unknown;
}

export interface IssuedRecord {
  id: string;
  credential: Credential;
  timestamp: string; // ISO
  worker: string;
}

