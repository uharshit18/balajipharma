import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { post } from '../../context/AccountContext';
import { AuthShell, Field, SubmitButton, ErrorText } from './AuthUI';

const EXPIRED = 'This link has expired or was already used. Please ask for a new one.';

// Opened from the reset email as /reset-password#token=... (after "#", so the token stays out of server logs).
const ResetPassword: React.FC = () => {
    const [token, setToken] = useState<string | null>(null); // null until the browser has read the address
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    useEffect(() => setToken(new URLSearchParams(window.location.hash.slice(1)).get('token') || ''), []);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await post('/api/auth/reset-password', { newPassword: password, token });
            setDone(true);
        } catch (err) {
            const message = (err as Error).message;
            setError(/token/i.test(message) ? EXPIRED : message);
        } finally {
            setBusy(false);
        }
    };

    if (done)
        return (
            <AuthShell title="Password changed" seoTitle="Set a new password | Balaji Pharma">
                <p role="status" className="text-sm text-slate-600 mb-6">Your new password is saved, and any phone or computer that was logged in has been logged out.</p>
                <Link to="/login" className="flex items-center justify-center w-full h-12 rounded-control bg-brandBlue hover:bg-blue-700 text-white font-semibold">Log in</Link>
            </AuthShell>
        );

    return (
        <AuthShell title="Set a new password" seoTitle="Set a new password | Balaji Pharma">
            <ErrorText message={token === '' ? EXPIRED : error} />
            {token !== '' && (
                <form onSubmit={submit}>
                    <Field label="New password" name="new-password" type="password" value={password} onChange={setPassword} autoComplete="new-password" minLength={8} hint="At least 8 characters." />
                    <SubmitButton busy={busy || token === null}>Save new password</SubmitButton>
                </form>
            )}
            <p className="mt-4 text-sm text-slate-600">
                <Link to="/forgot-password" className="text-brandBlue font-semibold underline">Ask for a new link</Link>
            </p>
        </AuthShell>
    );
};

export default ResetPassword;
