import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ErrorText, safeNext } from './AuthUI';
import { startSocialLogin } from '../../context/AccountContext';

// A button shows only when its keys were set in Vercel at build time (see vite.config.js), so none is ever dead.
const PROVIDERS = [
    {
        id: 'google' as const,
        name: 'Google',
        on: __GOOGLE_LOGIN__,
        logo: (
            <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
        ),
    },
    {
        id: 'facebook' as const,
        name: 'Facebook',
        on: __FACEBOOK_LOGIN__,
        logo: (
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                <path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
            </svg>
        ),
    },
].filter((p) => p.on);

// Why Google / Facebook sent the visitor back without logging in (Better Auth's ?error= codes).
const problem = (code: string) => {
    if (code === 'account_not_linked')
        return 'This email already has an account here. Log in the way you did before. To use Google with it from now on, first set a new password with "Forgot your password?".';
    if (code === 'email_not_found') return 'Your account there did not share an email address. Please sign up with your email instead.';
    if (code === 'access_denied') return 'Login was cancelled.';
    return 'That login did not work. Please try again, or use your email and password.';
};

export const SocialLogin: React.FC = () => {
    const [params] = useSearchParams();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [ready, setReady] = useState(false); // buttons need the page's scripts

    useEffect(() => {
        setReady(true);
        const code = params.get('error');
        if (code) setError(problem(code));
        // Back button from Google's page: the browser restores this page as it was, still "busy".
        const again = () => setBusy(false);
        window.addEventListener('pageshow', again);
        return () => window.removeEventListener('pageshow', again);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const go = async (provider: 'google' | 'facebook') => {
        setBusy(true);
        setError('');
        try {
            await startSocialLogin(provider, safeNext(params.get('next')));
        } catch (err) {
            setError((err as Error).message);
            setBusy(false);
        }
    };

    if (!PROVIDERS.length) return null;
    return (
        <div className="mb-6">
            <ErrorText message={error} />
            <div className="space-y-3">
                {PROVIDERS.map((p) => (
                    <button
                        key={p.id}
                        type="button"
                        disabled={busy || !ready}
                        onClick={() => go(p.id)}
                        className="w-full h-12 inline-flex items-center justify-center gap-3 rounded-control border border-slate-300 bg-white hover:border-brandBlue font-semibold text-ink"
                    >
                        {p.logo} Continue with {p.name}
                    </button>
                ))}
            </div>
            <p className="mt-6 flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or use your email</p>
        </div>
    );
};
