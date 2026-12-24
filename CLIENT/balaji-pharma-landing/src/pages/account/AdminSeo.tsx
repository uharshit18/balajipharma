import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthShell } from './AuthUI';
import { SEO_WORK } from './seoWork';
import { formatDate, formatDateTimeIST } from '../../config/site';

interface Day { date: string; clicks: number; impressions: number; position: number }
interface SeoData {
    days: Day[];
    latest: {
        date: string;
        at: string;
        searches: [query: string, clicks: number, impressions: number, position: number, before: number | null][];
        sitemap: { lastRead: string | null; errors: number } | null;
        inspectError: string;
        /** Pages in the sitemap that were never checked yet; the count of pages in Google waits for them. */
        unchecked: number;
    } | null;
    history: { date: string; indexed: number; total: number | null }[];
    notIndexed: { path: string; state: string; crawledAt: string | null }[];
    events: { date: string; text: string }[];
    error: string;
    account: string;
}

const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const num = (n: number) => n.toLocaleString('en-IN');

/** Totals for a set of days. Position is averaged over impressions, as Google does. */
const totals = (days: Day[]) => {
    const impressions = days.reduce((s, d) => s + d.impressions, 0);
    return {
        clicks: days.reduce((s, d) => s + d.clicks, 0),
        impressions,
        position: impressions ? days.reduce((s, d) => s + d.position * d.impressions, 0) / impressions : 0,
    };
};

type Week = ReturnType<typeof totals> & { start: string; end: string; partial: boolean };

/** Monday to Sunday weeks, oldest first. A week without its Sunday yet, or without its Monday at the very start, is partial. */
const byWeek = (days: Day[]): Week[] => {
    const groups = new Map<string, Day[]>();
    for (const d of days) {
        const monday = addDays(d.date, -((new Date(d.date).getUTCDay() + 6) % 7));
        groups.set(monday, [...(groups.get(monday) || []), d]);
    }
    const first = days[0]?.date;
    const last = days[days.length - 1]?.date;
    return [...groups].map(([start, list]) => ({ start, end: addDays(start, 6), partial: addDays(start, 6) > last || start < first, ...totals(list) }));
};

// Google's wording for pages it has not listed -> plain words. Anything else is shown as Google says it.
const REASONS: Record<string, string> = {
    'URL is unknown to Google': 'Google has not found it yet',
    'Discovered - currently not indexed': 'Found, not read yet',
    'Crawled - currently not indexed': 'Read, but left out for now',
};

const Change: React.FC<{ diff: number; lowerIsBetter?: boolean; text: string }> = ({ diff, lowerIsBetter, text }) => {
    if (!diff) return <span className="text-muted">No change</span>;
    const good = lowerIsBetter ? diff < 0 : diff > 0;
    return <span className={good ? 'text-emerald-700' : 'text-red-700'}>{diff > 0 ? '▲' : '▼'} {text}</span>;
};

const Tile: React.FC<{ label: string; value: string; children: React.ReactNode }> = ({ label, value, children }) => (
    <div className="rounded-card border border-line p-4">
        <div className="text-sm text-muted">{label}</div>
        <div className="text-2xl font-semibold text-ink mt-1">{value}</div>
        <div className="text-xs mt-1">{children}</div>
    </div>
);

/** Weekly columns. The line above shows the week pointed at (the last full one otherwise); the weekly log below has every figure. */
const WeekChart: React.FC<{ title: string; weeks: Week[]; value: (w: Week) => number }> = ({ title, weeks, value }) => {
    const [at, setAt] = useState<number | null>(null);
    const max = Math.max(1, ...weeks.map(value));
    const latest = weeks.length - 1;
    const shown = weeks[at ?? (latest > 0 && weeks[latest].partial ? latest - 1 : latest)];
    return (
        <figure className="rounded-card border border-line p-4 m-0">
            <figcaption className="text-sm text-muted">{title}</figcaption>
            <p className="text-sm text-ink mt-1 mb-3">
                <strong className="text-base">{num(value(shown))}</strong> in {formatDate(shown.start)} – {formatDate(shown.end)}{shown.partial && ' (part week)'}
            </p>
            <div className="flex h-32 border-b border-slate-300" role="img" aria-label={`${title}, last ${weeks.length} weeks. Highest week: ${num(max)}. All figures are in the weekly log.`} onPointerLeave={() => setAt(null)}>
                {weeks.map((w, i) => (
                    <div key={w.start} className="flex-1 flex items-end px-px" onPointerEnter={() => setAt(i)}>
                        <div
                            className={`w-full max-w-6 mx-auto rounded-t ${i === at ? 'bg-brandDark' : w.partial ? 'bg-blue-300' : 'bg-brandBlue'}`}
                            style={{ height: `${(value(w) / max) * 100}%` }}
                        />
                    </div>
                ))}
            </div>
            <div className="flex justify-between text-xs text-muted mt-1"><span>{formatDate(weeks[0].start)}</span><span>{formatDate(weeks[latest].end)}</span></div>
        </figure>
    );
};

const Section: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({ title, note, children }) => (
    <section className="mt-10">
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        {note && <p className="text-sm text-muted mt-1">{note}</p>}
        <div className="mt-4">{children}</div>
    </section>
);

const Table: React.FC<{ head: string[]; children: React.ReactNode }> = ({ head, children }) => (
    <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Table, scrolls sideways on small screens">
        <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
                <tr>{head.map((h, i) => <th key={h} scope="col" className={`px-1 sm:px-3 py-3 ${i ? 'text-right' : ''}`}>{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">{children}</tbody>
        </table>
    </div>
);
const Num: React.FC<{ children: React.ReactNode }> = ({ children }) => <td className="px-1 sm:px-3 py-3 text-right tabular-nums whitespace-nowrap">{children}</td>;

/** The first `count` rows, and a button for the rest. */
function useMore<T>(rows: T[], count: number): [T[], React.ReactNode] {
    const [all, setAll] = useState(false);
    const more = !all && rows.length > count && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 h-12 px-4 rounded-lg border border-slate-300 font-semibold text-slate-700">Show all {rows.length}</button>
    );
    return [all ? rows : rows.slice(0, count), more];
}

const Report: React.FC<{ data: SeoData }> = ({ data }) => {
    const { days, latest, history, notIndexed, events } = data;
    const weeks = useMemo(() => byWeek(days), [days]);
    const lastDay = days[days.length - 1].date;
    const between = (from: string, to: string) => totals(days.filter((d) => d.date >= from && d.date <= to));
    const now = between(addDays(lastDay, -27), lastDay);
    const before = between(addDays(lastDay, -55), addDays(lastDay, -28));
    const listed = history[history.length - 1];
    const listedBefore = history.filter((h) => h.date <= addDays(listed?.date || lastDay, -28)).pop() || history[0];
    const log = useMemo(() => [...events, ...SEO_WORK].sort((a, b) => b.date.localeCompare(a.date)), [events]);

    const [weekRows, moreWeeks] = useMore([...weeks].reverse(), 8);
    const [searchRows, moreSearches] = useMore(latest?.searches || [], 15);
    const [pageRows, morePages] = useMore(notIndexed, 10);
    const [logRows, moreLog] = useMore(log, 20);

    return (
        <>
            <p className="text-sm text-muted mb-4">Last 28 days, up to {formatDate(lastDay)}, compared with the 28 days before. Google's figures run about 2 days behind.</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Tile label="Clicks from Google" value={num(now.clicks)}><Change diff={now.clicks - before.clicks} text={`from ${num(before.clicks)}`} /></Tile>
                <Tile label="Times shown in Google" value={num(now.impressions)}><Change diff={now.impressions - before.impressions} text={`from ${num(before.impressions)}`} /></Tile>
                <Tile label="Average position" value={now.position.toFixed(1)}><Change diff={Number((now.position - before.position).toFixed(1))} lowerIsBetter text={`from ${before.position.toFixed(1)} (1 is the top)`} /></Tile>
                <Tile label="Pages in Google" value={listed ? `${listed.indexed}${listed.total ? ` of ${listed.total}` : ''}` : '—'}>
                    {listed ? <Change diff={listed.indexed - listedBefore.indexed} text={`from ${listedBefore.indexed} on ${formatDate(listedBefore.date)}`} /> : <span className="text-muted">{latest?.unchecked ? `Still checking, ${latest.unchecked} pages to go` : 'Not checked yet'}</span>}
                </Tile>
            </div>

            <div className="grid md:grid-cols-2 gap-3 mt-3">
                <WeekChart title="Clicks per week" weeks={weeks.slice(-26)} value={(w) => w.clicks} />
                <WeekChart title="Times shown per week" weeks={weeks.slice(-26)} value={(w) => w.impressions} />
            </div>

            <Section title="Log" note="What was done on the site, and what Google did after it.">
                <ul className="divide-y divide-slate-100 border-y border-slate-100 text-sm">
                    {logRows.map((e, i) => (
                        <li key={i} className="py-3 sm:flex gap-4">
                            <span className="block w-28 shrink-0 text-muted">{formatDate(e.date)}</span>
                            <span className="text-ink break-words min-w-0">{e.text}</span>
                        </li>
                    ))}
                </ul>
                {moreLog}
            </Section>

            <Section title="Week by week">
                <Table head={['Week', 'Clicks', 'Shown', 'Position']}>
                    {weekRows.map((w) => (
                        <tr key={w.start}>
                            <td className="px-1 sm:px-3 py-3">{formatDate(w.start)}{w.partial && <span className="text-muted"> (part)</span>}</td>
                            <Num>{num(w.clicks)}</Num>
                            <Num>{num(w.impressions)}</Num>
                            <Num>{w.position.toFixed(1)}</Num>
                        </tr>
                    ))}
                </Table>
                {moreWeeks}
            </Section>

            {searchRows.length > 0 && (
                <Section title="What people searched" note="Last 28 days. Google leaves out rare searches, so these add up to less than the totals above.">
                    <Table head={['Search', 'Clicks', 'Shown', 'Position']}>
                        {searchRows.map(([query, clicks, impressions, position, was]) => (
                            <tr key={query}>
                                <td className="px-1 sm:px-3 py-3 [overflow-wrap:anywhere]">{query}</td>
                                <Num>{num(clicks)}</Num>
                                <Num>{num(impressions)}</Num>
                                <Num>{position.toFixed(1)}<span className="block text-xs text-muted">{was === null ? 'new' : `was ${was.toFixed(1)}`}</span></Num>
                            </tr>
                        ))}
                    </Table>
                    {moreSearches}
                </Section>
            )}

            {listed && (
                <Section title="Pages not in Google yet" note={latest?.sitemap?.lastRead ? `Google last read the sitemap on ${formatDate(latest.sitemap.lastRead.slice(0, 10))}.` : undefined}>
                    {notIndexed.length === 0 ? <p className="text-sm text-muted">Every page checked is in Google.</p> : (
                        <ul className="divide-y divide-slate-100 border-y border-slate-100 text-sm">
                            {pageRows.map((p) => (
                                <li key={p.path} className="py-3">
                                    <a href={p.path} className="text-brandBlue underline break-all">{p.path}</a>
                                    <span className="block text-muted mt-1">{REASONS[p.state] || p.state}{p.crawledAt && `, last read ${formatDate(p.crawledAt.slice(0, 10))}`}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                    {morePages}
                </Section>
            )}
        </>
    );
};

// Owner-only page: progress in Google Search, from the daily log kept by api/_seo-sync.js.
const AdminSeo: React.FC = () => {
    const [data, setData] = useState<SeoData | null>(null);
    const [error, setError] = useState('');
    const [syncing, setSyncing] = useState(false);

    const load = useCallback(async () => {
        const res = await fetch('/api/seo');
        if (res.status === 401) return setError('Please log in with an admin account.');
        if (res.status === 403) return setError('This page is for Balaji Pharma admins only.');
        if (!res.ok) return setError('Could not load the figures. Please try again.');
        const body: SeoData = await res.json();
        setData(body);
        return body;
    }, []);

    useEffect(() => {
        (async () => {
            const body = await load();
            if (!body || (body.latest?.date === todayIST() && !body.latest.inspectError && body.latest.unchecked === 0)) return;
            setSyncing(true); // today's figures are not in yet: collect them now
            await fetch('/api/seo?sync=1').catch(() => null);
            await load();
            setSyncing(false);
        })();
    }, [load]);

    return (
        <AuthShell title="SEO progress" seoTitle="SEO progress | Balaji Pharma" wide>
            {error && (
                <p role="alert" className="mb-4 text-red-600">
                    {error} {error.includes('log in') && <Link to="/login?next=/admin/seo" className="underline">Log in</Link>}
                </p>
            )}
            {!data && !error && <p className="text-slate-500">Loading…</p>}
            {syncing && <p role="status" className="mb-4 p-4 rounded-lg bg-blue-50 text-blue-900 text-sm">Getting today's figures from Google. This can take up to 2 minutes.</p>}
            {data?.error && !syncing && (
                <div role="alert" className="mb-4 p-4 rounded-lg bg-amber-50 text-amber-900 text-sm break-words">
                    <strong>Google did not give today's figures.</strong> It is tried again every day, and when this page is opened.
                    <br />Google's answer: {data.error}
                    <br />Account used: {data.account || 'none set'}
                </div>
            )}
            {data && (data.days.length > 0 ? <Report data={data} /> : !syncing && !data.error && <p className="text-slate-500">No figures yet.</p>)}
            {data?.latest && <p className="mt-8 text-xs text-muted">Last updated {formatDateTimeIST(data.latest.at)}. Updates by itself every morning.</p>}
        </AuthShell>
    );
};

export default AdminSeo;
