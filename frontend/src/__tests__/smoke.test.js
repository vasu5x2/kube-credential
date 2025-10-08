import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import App from '../App';
describe('App', () => {
    it('renders', () => {
        const { getByText } = render(_jsx(App, {}));
        expect(getByText('Kube Credential')).toBeTruthy();
    });
});
