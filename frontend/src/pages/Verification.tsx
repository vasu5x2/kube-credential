import { useState } from 'react';
import { verifyCredential } from '../api';

export default function Verification() {
  const [input, setInput] = useState('{"id":"sample-1"}');
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    try {
      setLoading(true);
      const data = await verifyCredential(input);
      setResult(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setResult(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h2>Verify Credential</h2>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={10} />
      <button onClick={submit} disabled={loading}>{loading ? 'Verifying...' : 'Verify'}</button>
      <pre className="result">{result}</pre>
    </section>
  );
}

