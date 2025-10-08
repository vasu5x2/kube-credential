import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { issueCredential } from '../api';
export default function Issuance() {
    const [input, setInput] = useState('{"id":"sample-1","name":"Alice"}');
    const [result, setResult] = useState('');
    const [loading, setLoading] = useState(false);
    async function submit() {
        try {
            setLoading(true);
            const data = await issueCredential(input);
            setResult(JSON.stringify(data, null, 2));
        }
        catch (e) {
            setResult(e.message);
        }
        finally {
            setLoading(false);
        }
    }
    return (_jsxs("section", { children: [_jsx("h2", { children: "Issue Credential" }), _jsx("textarea", { value: input, onChange: (e) => setInput(e.target.value), rows: 10 }), _jsx("button", { onClick: submit, disabled: loading, children: loading ? 'Issuing...' : 'Issue' }), _jsx("pre", { className: "result", children: result })] }));
}
