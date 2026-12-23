import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { post, useAccount } from '../../context/AccountContext';
import { AuthShell, Field, SubmitButton, ErrorText, MOBILE_PATTERN, safeNext } from './AuthUI';

// Shown once after a first login with Google or Facebook, which only give a name and an email.
// Everything here is optional (owner's rule); My account links back to it.
const Welcome: React.FC = () => {
    const { status, user, refresh } = useAccount();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [form, setForm] = useState({ shopName: '', drugLicence: '', phone: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const set = (key: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [key]: v }));
    const done = () => navigate(safeNext(params.get('next')));

    useEffect(() => {
        if (user) setForm({ shopName: user.shopName, drugLicence: user.drugLicence || '', phone: user.phone || '' });
    }, [user]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await post('/api/auth/update-user', { shopName: form.shopName.trim(), drugLicence: form.drugLicence.trim(), phone: form.phone.trim() });
            await refresh();
            done();
        } catch (err) {
            setError((err as Error).message);
            setBusy(false);
        }
    };

    return (
        <AuthShell title="Your pharmacy details" seoTitle="Your pharmacy details | Balaji Pharma">
            {status === 'unknown' && <p className="text-slate-500">Checking your account…</p>}
            {status === 'anon' && (
                <p className="text-slate-600">
                    You are not logged in. <Link to="/login" className="text-brandBlue font-semibold underline">Log in</Link>
                </p>
            )}
            {user && (
                <form onSubmit={submit}>
                    <p className="text-sm text-slate-600 mb-6">You are logged in. Add your pharmacy details so your orders are filled in for you, or skip this and add them later under My account.</p>
                    <ErrorText message={error} />
                    <Field label="Pharmacy / shop name" name="shopName" value={form.shopName} onChange={set('shopName')} autoComplete="organization" optional />
                    <Field label="Drug licence number" name="drugLicence" value={form.drugLicence} onChange={set('drugLicence')} hint="As printed on your Form 20/21 (or 20B/21B) licence." optional />
                    <Field label="Mobile number" name="phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" pattern={MOBILE_PATTERN} hint="10-digit Indian mobile number." optional />
                    <SubmitButton busy={busy}>Save</SubmitButton>
                    <button type="button" onClick={done} className="mt-3 w-full h-12 rounded-control border border-slate-300 font-semibold text-ink hover:border-brandBlue">
                        Skip for now
                    </button>
                </form>
            )}
        </AuthShell>
    );
};

export default Welcome;
