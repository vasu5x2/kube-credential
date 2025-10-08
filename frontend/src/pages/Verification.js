import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { verifyCredential } from '../api';
export default function Verification() {
    const [input, setInput] = useState('{"id":"sample-1"}');
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);
    async function submit() {
        try {
            setLoading(true);
            const data = await verifyCredential(input);
            setResult(JSON.stringify(data, null, 2));
        }
        catch (e) {
            setResult(e.message);
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("section", { children: [_jsx("h2", { children: "Verify Credential" }), _jsx("textarea", { value: input, onChange: (e) => setInput(e.target.value), rows: 10 }), _jsx("button", { onClick: submit, disabled: loading, children: loading ? 'Verifying...' : 'Verify' }), _jsx("pre", { className: "result", children: result })] }));
}
