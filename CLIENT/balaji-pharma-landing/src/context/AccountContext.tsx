import React, { createContext, useCallback, useContext, useEffect, useState, startTransition } from 'react';

// Retailer account state. Visitors who never signed in make no account requests at all:
// /api/me is only called when this browser has signed in before (flag in localStorage).

export type AccountStatus = 'unknown' | 'anon' | 'pending' | 'approved';
export interface AccountUser {
    name: string;
    email: string;
    shopName: string;
    phone?: string;
    drugLicence?: string;
    approved: boolean;
    /** false for accounts made with Google or Facebook */
    hasPassword: boolean;
}
interface AccountState {
    status: AccountStatus;
    user: AccountUser | null;
    admin: boolean;
}
interface AccountContextType extends AccountState {
    /** Approved retailers (and admins) see trade rates and stock. */
    canSeeTrade: boolean;
    refresh: () => Promise<void>;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (data: { name: string; email: string; password: string; shopName: string; drugLicence: string; phone: string }) => Promise<void>;
    signOut: () => Promise<void>;
}

const FLAG = 'bp_signed_in';
const AccountContext = createContext<AccountContextType | undefined>(undefined);

export async function post(path: string, body: unknown) {
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || data?.error || 'Something went wrong. Please try again.');
    }
    return res.json();
}

/** Sends the visitor to Google or Facebook; a new account comes back to /welcome, a known one straight to `next`. */
export async function startSocialLogin(provider: 'google' | 'facebook', next: string) {
    const q = `next=${encodeURIComponent(next)}`;
    const { url } = await post('/api/auth/sign-in/social', { provider, callbackURL: next, newUserCallbackURL: `/welcome?${q}`, errorCallbackURL: `/login?${q}` });
    localStorage.setItem(FLAG, '1'); // the page they come back to then checks the session
    window.location.assign(url);
}

export const AccountProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // 'unknown' on the server and on the first browser render, so pre-rendered HTML always matches.
    const [state, setState] = useState<AccountState>({ status: 'unknown', user: null, admin: false });

    const refresh = useCallback(async () => {
        try {
            const res = await fetch('/api/me');
            const data = await res.json();
            if (data?.user) {
                localStorage.setItem(FLAG, '1');
                setState({ status: data.canSeeTrade ? 'approved' : 'pending', user: data.user, admin: Boolean(data.admin) });
            } else {
                localStorage.removeItem(FLAG);
                setState({ status: 'anon', user: null, admin: false });
            }
        } catch {
            setState({ status: 'anon', user: null, admin: false });
        }
    }, []);

    useEffect(() => {
        let signedInBefore = false;
        try {
            signedInBefore = localStorage.getItem(FLAG) === '1';
        } catch {
            // storage blocked: treat as signed out
        }
        if (signedInBefore) startTransition(() => void refresh());
        else startTransition(() => setState({ status: 'anon', user: null, admin: false }));
    }, [refresh]);

    const signIn = useCallback(async (email: string, password: string) => {
        await post('/api/auth/sign-in/email', { email, password });
        await refresh();
    }, [refresh]);

    const signUp = useCallback<AccountContextType['signUp']>(async (data) => {
        await post('/api/auth/sign-up/email', data);
        await refresh();
    }, [refresh]);

    const signOut = useCallback(async () => {
        await post('/api/auth/sign-out', {}).catch(() => {});
        localStorage.removeItem(FLAG);
        setState({ status: 'anon', user: null, admin: false });
    }, []);

    return (
        <AccountContext.Provider value={{ ...state, canSeeTrade: state.status === 'approved', refresh, signIn, signUp, signOut }}>
            {children}
        </AccountContext.Provider>
    );
};

export const useAccount = () => {
    const ctx = useContext(AccountContext);
    if (!ctx) throw new Error('useAccount must be used inside AccountProvider');
    return ctx;
};
