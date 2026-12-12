import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccount } from '../../context/AccountContext';
import { AuthShell } from './AuthUI';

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
                        <div><dt className="inline font-semibold">Shop: </dt><dd className="inline">{user.shopName}</dd></div>
                        <div><dt className="inline font-semibold">Email: </dt><dd className="inline">{user.email}</dd></div>
                    </dl>
                    {status === 'pending' ? (
                        <p className="mb-6 p-4 rounded-lg bg-amber-50 text-amber-900 text-sm">
                            Your account is waiting for approval. We will check your drug licence, usually within one working day.
                            Trade rates and stock appear here as soon as it is approved.
                        </p>
                    ) : (
                        <p className="mb-6 p-4 rounded-lg bg-emerald-50 text-emerald-900 text-sm">
                            Approved: you can see trade rates and live stock on every{' '}
                            <Link to="/wholesale-medicines-rajasthan" className="underline font-semibold">brand price list</Link>.
                        </p>
                    )}
                    {admin && (
                        <p className="mb-6">
                            <Link to="/admin/retailers" className="text-brandBlue font-semibold underline">Approve retailer accounts</Link>
                        </p>
                    )}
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
