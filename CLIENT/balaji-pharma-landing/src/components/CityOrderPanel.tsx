import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import topBrands from '../config/topBrands.json';

// City pages, under the introduction: a medicine search and the owner's top price lists.
export const CityOrderPanel: React.FC<{ city: string }> = ({ city }) => (
    <section aria-label={`Order medicines in ${city}`} className="mt-10 rounded-card border border-line bg-white p-4 md:p-6 shadow-rest">
        <form action="/wholesale-medicines-rajasthan" method="get" role="search">
            <label htmlFor="city-search" className="block text-base font-bold text-ink mb-2">Check a medicine for your shop in {city}</label>
            <div className="flex gap-2">
                <input id="city-search" name="q" type="search" required placeholder="Medicine or brand" autoComplete="off" enterKeyHint="search" className="flex-1 w-full min-w-0 h-12 px-3 rounded-control border border-slate-400 text-base text-ink placeholder:text-slate-500" />
                <button type="submit" className="inline-flex items-center gap-2 h-12 px-4 rounded-control bg-brandBlue text-white font-semibold hover:bg-blue-700 transition-colors duration-fast">
                    <Search size={18} aria-hidden="true" /> Search
                </button>
            </div>
        </form>
        <h3 className="mt-5 mb-2 text-sm font-semibold text-muted">Price lists</h3>
        <ul className="flex flex-wrap gap-2">
            {topBrands.map((b) => (
                <li key={b.slug}>
                    <Link to={`/wholesale-medicines/pharmaceutical-brands/${b.slug}`} className="inline-flex items-center min-h-11 px-3 rounded-control border border-line text-sm font-medium text-ink hover:border-brandBlue hover:text-brandBlue transition-colors duration-fast">{b.name}</Link>
                </li>
            ))}
        </ul>
    </section>
);
