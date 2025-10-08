import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import Issuance from './pages/Issuance';
import Verification from './pages/Verification';
export default function App() {
    const [page, setPage] = useState('issue');
    return (_jsxs("div", { className: "container", children: [_jsxs("header", { children: [_jsx("h1", { children: "Kube Credential" }), _jsxs("nav", { children: [_jsx("button", { className: page === 'issue' ? 'active' : '', onClick: () => setPage('issue'), children: "Issuance" }), _jsx("button", { className: page === 'verify' ? 'active' : '', onClick: () => setPage('verify'), children: "Verification" })] })] }), _jsx("main", { children: page === 'issue' ? _jsx(Issuance, {}) : _jsx(Verification, {}) })] }));
}
