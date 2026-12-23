import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthShell } from './AuthUI';
import { formatDateTimeIST } from '../../config/site';

interface Retailer {
    id: string;
    name: string;
    email: string;
    shopName: string;
    drugLicence: string;
    phone: string;
    approved: boolean;
    createdAt: string;
}

// Owner-only page (emails in ADMIN_EMAILS): approve or revoke retailer accounts.
const AdminRetailers: React.FC = () => {
    const [rows, setRows] = useState<Retailer[] | null>(null);
    const [error, setError] = useState('');
    const [busyId, setBusyId] = useState('');
    const [tempPassword, setTempPassword] = useState<{ shop: string; password: string } | null>(null);

    const load = useCallback(async () => {
        const res = await fetch('/api/retailers');
        if (res.status === 401) return setError('Please log in with an admin account.');
        if (res.status === 403) return setError('This page is for Balaji Pharma admins only.');
        if (!res.ok) return setError('Could not load the list. Please try again.');
        setError('');
        setRows((await res.json()).retailers);
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const setApproved = async (id: string, approved: boolean) => {
        setBusyId(id);
        const res = await fetch('/api/retailers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, approved }) });
        setBusyId('');
        if (!res.ok) return setError('Could not save the change. Please try again.');
        load();
    };

    // Forgotten password: set a new temporary one and show it once, to pass on by WhatsApp or phone.
    const resetPassword = async (r: Retailer) => {
        if (!window.confirm(`Set a new temporary password for ${r.shopName || r.name}? Their current password stops working.`)) return;
        setBusyId(r.id);
        const res = await fetch('/api/retailers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id, resetPassword: true }) });
        setBusyId('');
        if (!res.ok) return setError('Could not reset the password. Please try again.');
        setTempPassword({ shop: r.shopName || r.name, password: (await res.json()).password });
    };

    const pending = rows?.filter((r) => !r.approved).length ?? 0;

    return (
        <AuthShell title="Retailer accounts" seoTitle="Retailer accounts | Balaji Pharma" wide>
            {error && (
                <p role="alert" className="mb-4 text-red-600">
                    {error} {error.includes('log in') && <Link to="/login?next=/admin/retailers" className="underline">Log in</Link>}
                </p>
            )}
            {tempPassword && (
                <div role="status" className="mb-4 p-4 rounded-lg bg-amber-50 text-amber-900 text-sm">
                    New temporary password for <strong>{tempPassword.shop}</strong>: <code className="font-mono text-base select-all">{tempPassword.password}</code>
                    <br />Send it to the retailer and ask them to change it under My account. It is not shown again.
                    <button type="button" onClick={() => setTempPassword(null)} className="ml-2 underline">Done</button>
                </div>
            )}
            {!rows && !error && <p className="text-slate-500">Loading…</p>}
            {rows && (
                <>
                    <p className="mb-4 text-sm text-slate-600">{rows.length} accounts, {pending} blocked. New accounts see trade rates and stock at once; block an account to switch that off.</p>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th scope="col" className="p-3">Shop / name</th>
                                    <th scope="col" className="p-3">Drug licence</th>
                                    <th scope="col" className="p-3">Contact</th>
                                    <th scope="col" className="p-3">Registered</th>
                                    <th scope="col" className="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rows.map((r) => (
                                    <tr key={r.id}>
                                        <td className="p-3"><div className="font-semibold">{r.shopName || '—'}</div><div className="text-slate-500">{r.name}</div></td>
                                        <td className="p-3 font-mono">{r.drugLicence || '—'}</td>
                                        <td className="p-3"><div>{r.phone || '—'}</div><div className="text-slate-500">{r.email}</div></td>
                                        <td className="p-3 text-slate-500">{formatDateTimeIST(r.createdAt)}</td>
                                        <td className="p-3">
                                            <button
                                                type="button"
                                                disabled={busyId === r.id}
                                                onClick={() => setApproved(r.id, !r.approved)}
                                                className={`h-12 px-4 rounded-lg font-semibold ${r.approved ? 'border border-slate-300 text-slate-700' : 'bg-emerald-700 text-white'}`}
                                            >
                                                {r.approved ? 'Active: block' : 'Blocked: unblock'}
                                            </button>
                                            <button
                                                type="button"
                                                disabled={busyId === r.id}
                                                onClick={() => resetPassword(r)}
                                                className="block mt-2 min-h-12 text-sm text-slate-600 underline"
                                            >
                                                Reset password
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </AuthShell>
    );
};

export default AdminRetailers;
