const ISSUANCE_API = import.meta.env.VITE_ISSUANCE_API_URL || 'http://localhost:4001';
const VERIFICATION_API = import.meta.env.VITE_VERIFICATION_API_URL || 'http://localhost:4002';
export async function issueCredential(jsonText) {
    const payload = JSON.parse(jsonText);
    const res = await fetch(`${ISSUANCE_API}/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok)
        throw new Error(data?.error || 'Issue failed');
    return data;
}
export async function verifyCredential(jsonText) {
    const payload = JSON.parse(jsonText);
    const res = await fetch(`${VERIFICATION_API}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok)
        throw new Error(data?.message || data?.error || 'Verify failed');
    return data;
}
