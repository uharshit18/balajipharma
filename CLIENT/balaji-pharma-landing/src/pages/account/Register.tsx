import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAccount } from '../../context/AccountContext';
import { AuthShell, WhyLogin, Field, SubmitButton, ErrorText, MOBILE_PATTERN, safeNext } from './AuthUI';
import { SocialLogin } from './SocialLogin';

const Register: React.FC = () => {
    const { signUp } = useAccount();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [form, setForm] = useState({ name: '', shopName: '', drugLicence: '', phone: '', email: '', password: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const set = (key: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await signUp({
                name: form.name.trim(),
                shopName: form.shopName.trim(),
                drugLicence: form.drugLicence.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                password: form.password,
            });
            navigate(safeNext(params.get('next')));
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell title="Create a retailer account" seoTitle="Create a retailer account | Balaji Pharma" aside={<WhyLogin />}>
            <p className="text-sm text-slate-600 mb-6">
                For licensed buyers only. Trade rates and live stock show as soon as your account is created.
            </p>
            <SocialLogin />
            <form onSubmit={submit}>
                <ErrorText message={error} />
                <Field label="Your name" name="name" value={form.name} onChange={set('name')} autoComplete="name" />
                <Field label="Shop / firm name" name="shopName" value={form.shopName} onChange={set('shopName')} autoComplete="organization" />
                <Field label="Drug licence number" name="drugLicence" value={form.drugLicence} onChange={set('drugLicence')} hint="As printed on your Form 20/21 (or 20B/21B) licence. Add it now or later; helps us serve you." optional />
                <Field label="Mobile number" name="phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" pattern={MOBILE_PATTERN} hint="10-digit Indian mobile number." />
                <Field label="Email" name="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
                <Field label="Password" name="password" type="password" value={form.password} onChange={set('password')} autoComplete="new-password" minLength={8} hint="At least 8 characters." />
                <SubmitButton busy={busy}>Create account</SubmitButton>
            </form>
            <p className="mt-6 text-sm text-slate-600">
                Already registered? <Link to="/login" className="text-brandBlue font-semibold underline">Log in</Link>
            </p>
        </AuthShell>
    );
};

export default Register;
