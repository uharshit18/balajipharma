import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAccount } from '../../context/AccountContext';
import { AuthShell, WhyLogin, Field, SubmitButton, ErrorText, safeNext } from './AuthUI';
import { waLink, telHref, MOBILE, displayPhone } from '../../config/site';

const Login: React.FC = () => {
    const { signIn } = useAccount();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await signIn(email.trim(), password);
            navigate(safeNext(params.get('next')));
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell title="Retailer login" seoTitle="Retailer login | Balaji Pharma" aside={<WhyLogin />}>
            <p className="text-sm text-slate-600 mb-6">Approved retailers can see trade rates and live stock.</p>
            <form onSubmit={submit} noValidate={false}>
                <ErrorText message={error} />
                <Field label="Email" name="email" type="email" value={email} onChange={setEmail} autoComplete="email" />
                <Field label="Password" name="password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
                <SubmitButton busy={busy}>Log in</SubmitButton>
            </form>
            <p className="mt-4 text-sm text-slate-600">
                Forgot your password? <a href={waLink('Hello, I forgot my retailer login password. My registered email is: ')} className="text-brandBlue font-semibold underline">WhatsApp us</a>{' '}
                or call <a href={telHref(MOBILE)} className="text-brandBlue font-semibold underline">{displayPhone(MOBILE)}</a> and we will set a new one.
            </p>
            <p className="mt-4 text-sm text-slate-600">
                New retailer? <Link to={`/register${params.get('next') ? `?next=${encodeURIComponent(params.get('next') || '')}` : ''}`} className="text-brandBlue font-semibold underline">Create an account</Link>
            </p>
        </AuthShell>
    );
};

export default Login;
