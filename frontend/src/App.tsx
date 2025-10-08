import { useState } from 'react';
import Issuance from './pages/Issuance';
import Verification from './pages/Verification';

export default function App() {
  const [page, setPage] = useState<'issue'|'verify'>('issue');
  return (
    <div className="container">
      <header>
        <h1>Kube Credential</h1>
        <nav>
          <button className={page==='issue'?'active':''} onClick={() => setPage('issue')}>Issuance</button>
          <button className={page==='verify'?'active':''} onClick={() => setPage('verify')}>Verification</button>
        </nav>
      </header>
      <main>
        {page === 'issue' ? <Issuance /> : <Verification />}
      </main>
    </div>
  );
}

