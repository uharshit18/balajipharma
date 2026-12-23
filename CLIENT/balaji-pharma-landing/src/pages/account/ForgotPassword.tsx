import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { post } from '../../context/AccountContext';
import { AuthShell, Field, SubmitButton, ErrorText } from './AuthUI';
import { waLink, telHref, MOBILE, displayPhone } from '../../config/site';

const ForgotPassword: React.FC = () => {
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await post('/api/auth/request-password-reset', { email: email.trim() });
            setSent(true);
        } catch (err) {
            const message = (err as Error).message;
            // The server says "isn't enabled" until the shop's email sending is set up.
            setError(/enabled/.test(message) ? 'We cannot send reset emails right now. Please WhatsApp or call us and we will set a new password.' : message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell title="Forgot your password?" seoTitle="Forgot password | Balaji Pharma">
            {sent ? (
                <div role="status" className="text-sm text-slate-600 space-y-3">
                    <p className="text-base font-semibold text-ink">Check your email</p>
                    <p>
                        If <strong className="text-ink break-all">{email.trim()}</strong> has an account, we have sent it a link to set a new password.
                        The link works for 1 hour. Look in the spam folder too.
                    </p>
                    <button type="button" onClick={() => setSent(false)} className="py-1 text-brandBlue font-semibold underline">Use a different email</button>
                </div>
            ) : (
                <>
                    <p className="text-sm text-slate-600 mb-6">Enter the email you signed up with. We will send you a link to set a new password.</p>
                    <form onSubmit={submit}>
                        <ErrorText message={error} />
                        <Field label="Email" name="email" type="email" value={email} onChange={setEmail} autoComplete="email" />
                        <SubmitButton busy={busy}>Send reset link</SubmitButton>
                    </form>
                </>
            )}
            <p className="mt-6 text-sm text-slate-600">
                No email, or not sure which one you used?{' '}
                <a href={waLink('Hello, I forgot my retailer login password. My registered email is: ')} target="_blank" rel="noreferrer" className="text-brandBlue font-semibold underline">WhatsApp us</a>{' '}
                or call <a href={telHref(MOBILE)} className="text-brandBlue font-semibold underline">{displayPhone(MOBILE)}</a>.
            </p>
            <p className="mt-4 text-sm text-slate-600">
                <Link to="/login" className="text-brandBlue font-semibold underline">Back to login</Link>
            </p>
        </AuthShell>
    );
};

export default ForgotPassword;
