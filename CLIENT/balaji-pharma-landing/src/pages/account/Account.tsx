import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccount } from '../../context/AccountContext';
import { AuthShell, Field, SubmitButton, ErrorText } from './AuthUI';

// Change password (Better Auth's built-in endpoint); also how a retailer replaces a temporary password from the admin.
const ChangePassword: React.FC = () => {
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        setDone(false);
        const res = await fetch('/api/auth/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword: current, newPassword: next, revokeOtherSessions: true }),
        });
        setBusy(false);
        if (!res.ok) {
            const body = await res.json().catch(() => ({}));
            return setError(body?.message || 'Could not change the password. Check your current password.');
        }
        setCurrent('');
        setNext('');
        setDone(true);
    };

    return (
        <form onSubmit={submit} className="mb-8 pt-6 border-t border-slate-200">
            <h2 className="font-semibold text-slate-900 mb-4">Change password</h2>
            <ErrorText message={error} />
            {done && <p role="status" className="mb-4 text-sm text-emerald-700">Password changed.</p>}
            <Field label="Current password" name="currentPassword" type="password" value={current} onChange={setCurrent} autoComplete="current-password" />
            <Field label="New password" name="newPassword" type="password" value={next} onChange={setNext} autoComplete="new-password" minLength={8} hint="At least 8 characters." />
            <SubmitButton busy={busy}>Change password</SubmitButton>
        </form>
    );
};

const Account: React.FC = () => {
    const { status, user, admin, signOut } = useAccount();
    const navigate = useNavigate();

    return (
        <AuthShell title="My account" seoTitle="My account | Balaji Pharma">
            {status === 'unknown' && <p className="text-slate-500">Checking your account…</p>}
            {status === 'anon' && (
                <p className="text-slate-600">
                    You are not logged in. <Link to="/login" className="text-brandBlue font-semibold underline">Log in</Link> or{' '}
                    <Link to="/register" className="text-brandBlue font-semibold underline">create a retailer account</Link>.
                </p>
            )}
            {user && (
                <>
                    <dl className="text-sm space-y-1 mb-6">
                        <div><dt className="inline font-semibold">Name: </dt><dd className="inline">{user.name}</dd></div>
                        <div><dt className="inline font-semibold">Shop: </dt><dd className="inline">{user.shopName || 'not added yet'}</dd></div>
                        <div><dt className="inline font-semibold">Email: </dt><dd className="inline">{user.email}</dd></div>
                    </dl>
                    <p className="mb-6 text-sm">
                        <Link to="/welcome" className="text-brandBlue font-semibold underline">{user.shopName ? 'Edit pharmacy details' : 'Add pharmacy details'}</Link>
                    </p>
                    {status === 'pending' ? (
                        <p className="mb-6 p-4 rounded-lg bg-amber-50 text-amber-900 text-sm">
                            Trade rates and stock are switched off for this account. Please call or WhatsApp us to switch them back on.
                        </p>
                    ) : (
                        <p className="mb-6 p-4 rounded-lg bg-emerald-50 text-emerald-900 text-sm">
                            You can see trade rates and live stock on every{' '}
                            <Link to="/wholesale-medicines-rajasthan" className="underline font-semibold">brand price list</Link>.
                        </p>
                    )}
                    {admin && (
                        <p className="mb-6">
                            <Link to="/admin/retailers" className="text-brandBlue font-semibold underline">Manage retailer accounts</Link>
                            <br />
                            <Link to="/admin/seo" className="inline-block mt-3 text-brandBlue font-semibold underline">SEO progress and log</Link>
                        </p>
                    )}
                    {user.hasPassword && <ChangePassword />}
                    <button
                        type="button"
                        onClick={async () => { await signOut(); navigate('/'); }}
                        className="h-12 px-6 rounded-lg border border-slate-300 font-semibold text-slate-800"
                    >
                        Log out
                    </button>
                </>
            )}
        </AuthShell>
    );
};

export default Account;
