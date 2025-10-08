import { useState } from 'react';
import { issueCredential } from '../api';

export default function Issuance() {
  const [input, setInput] = useState('{"id":"sample-1","name":"Alice"}');
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    try {
      setLoading(true);
      const data = await issueCredential(input);
      setResult(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setResult(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h2>Issue Credential</h2>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={10} />
      <button onClick={submit} disabled={loading}>{loading ? 'Issuing...' : 'Issue'}</button>
      <pre className="result">{result}</pre>
    </section>
  );
}

