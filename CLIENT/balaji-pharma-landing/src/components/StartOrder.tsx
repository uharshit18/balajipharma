import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import FORMS from '../config/medicineForms.json';
import { formatDateTimeIST } from '../config/site';
import { usePageData } from '../context/PageData';
import { fetchJson } from '../utils/load';
import type { HomeData } from '../types';

const number = new Intl.NumberFormat('en-IN');

// Two ways into the catalogue besides search: by type of medicine, and the price lists that changed last.
// Counts and dates come from the billing export at build time (scripts/build-data-files.mjs -> /data/home.json).
export const StartOrder: React.FC = () => {
    const { home } = usePageData();
    const [data, setData] = useState<HomeData | null>(home || null);
    useEffect(() => {
        if (!data) fetchJson<HomeData>('/data/home.json').then(setData).catch(() => {}); // the links work without the counts
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <section aria-labelledby="types-title" className="py-10 md:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 id="types-title" className="text-2xl md:text-4xl font-bold text-ink mb-5 md:mb-8">Browse by type</h2>
                <ul className="grid grid-cols-4 lg:grid-cols-8 gap-2 md:gap-4">
                    {FORMS.map(({ key, label }) => (
                        <li key={key}>
                            <Link
                                to={`/wholesale-medicines-rajasthan?type=${key}`}
                                className="group h-full flex flex-col items-center text-center rounded-card border border-line bg-gradient-to-b from-brandLight to-white px-1 py-3 md:px-2 md:py-4 hover:border-brandBlue hover:shadow-raised transition-shadow duration-base"
                            >
                                <img src={`/assets/forms/${key}.svg`} alt="" width="96" height="96" loading="lazy" decoding="async" className="w-12 h-12 md:w-20 md:h-20 mb-2" />
                                <span className="text-xs md:text-sm font-semibold text-ink leading-tight group-hover:text-brandBlue">{label}</span>
                                {data && <span className="hidden md:block text-xs text-muted tabular-nums mt-1">{number.format(data.forms[key])} listed</span>}
                            </Link>
                        </li>
                    ))}
                </ul>

                {data && (
                    <>
                        <div className="flex items-center justify-between gap-4 mt-5 md:mt-12 mb-2 md:mb-4">
                            <h3 className="text-lg md:text-2xl font-bold text-ink">Latest price list updates</h3>
                            <Link to="/wholesale-medicines-rajasthan" className="inline-flex items-center gap-1 min-h-11 text-sm font-semibold text-brandBlue hover:underline whitespace-nowrap">
                                All brands <ArrowRight size={16} aria-hidden="true" />
                            </Link>
                        </div>
                        {/* Phones: a row to swipe (keeps the page short); larger screens: a grid. */}
                        <ul className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-px-4 sm:scroll-px-6 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 pb-2">
                            {data.updated.map((b) => (
                                <li key={b.slug} className="flex-none w-[78%] sm:w-[45%] md:w-auto snap-start">
                                    <Link to={`/wholesale-medicines/pharmaceutical-brands/${b.slug}`} className="group h-full flex items-center gap-4 rounded-card border border-line bg-white p-3 md:p-4 hover:border-brandBlue hover:shadow-raised transition-shadow duration-base">
                                        <span className="flex-none w-16 h-12 flex items-center justify-center">
                                            {b.logo ? (
                                                <img src={b.logo} alt="" width="64" height="48" loading="lazy" decoding="async" className="max-w-full max-h-full object-contain" />
                                            ) : (
                                                <span className="w-10 h-10 rounded-full bg-brandLight flex items-center justify-center text-lg font-bold text-brandBlue" aria-hidden="true">{b.name.charAt(0)}</span>
                                            )}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block font-semibold text-ink leading-snug group-hover:text-brandBlue">{b.name}</span>
                                            <span className="block text-xs text-muted tabular-nums mt-0.5">{number.format(b.count)} medicines · <span className="whitespace-nowrap">{formatDateTimeIST(b.updatedAt).split(',')[0]}</span></span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </section>
    );
};
