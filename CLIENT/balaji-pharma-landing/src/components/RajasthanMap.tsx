import React from 'react';
import { OUTLINE, CITIES, HQ, VIEW, project } from '../data/rajasthan';

const hq = project(HQ);
const outline = OUTLINE.map(project).map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;

// Where a name sits next to its dot.
const SIDE = {
    left: '-translate-x-full -translate-y-1/2 -ml-2',
    right: '-translate-y-1/2 ml-2',
    up: '-translate-x-1/2 -translate-y-full -mt-2',
    down: 'mt-2',
};

// Coverage map on a dark panel: Rajasthan, our Bhilwara base and the cities with their own page.
// A picture only (the city links are beside it). Names are HTML, so they stay 12 px at every size;
// phones leave out the names of the small towns, which would cover their neighbours.
export const RajasthanMap: React.FC = () => (
    <div
        role="img"
        aria-label={`Map of Rajasthan showing Bhilwara, ${CITIES.map((c) => c.name).join(', ')}`}
        className="w-full h-full flex items-center justify-center [container-type:size]"
    >
        {/* As large as fits the panel in both directions, so the names stay on their dots */}
        <div className="relative w-full" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}`, width: `min(100cqw, ${(100 * VIEW.w) / VIEW.h}cqh)` }}>
            <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
                <defs>
                    <linearGradient id="raj-fill" x1="0" y1="0" x2="1" y2="1">
                        <stop stopColor="#1e40af" stopOpacity="0.55" />
                        <stop offset="1" stopColor="#0f766e" stopOpacity="0.35" />
                    </linearGradient>
                    <radialGradient id="raj-hub">
                        <stop stopColor="#60a5fa" stopOpacity="0.6" />
                        <stop offset="1" stopColor="#60a5fa" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <polygon points={outline} fill="url(#raj-fill)" stroke="#60a5fa" strokeOpacity="0.7" strokeWidth="1.5" strokeLinejoin="round" />
                <circle cx={hq.x} cy={hq.y} r="46" fill="url(#raj-hub)" />
                {CITIES.map((c) => {
                    const p = project(c.at);
                    // A gentle arc from Bhilwara to the city.
                    const mid = { x: (hq.x + p.x) / 2 + (p.y - hq.y) * 0.16, y: (hq.y + p.y) / 2 - (p.x - hq.x) * 0.16 };
                    return (
                        <g key={c.name}>
                            <path d={`M${hq.x} ${hq.y}Q${mid.x} ${mid.y} ${p.x} ${p.y}`} fill="none" stroke="#93c5fd" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 4" />
                            <circle cx={p.x} cy={p.y} r="4.5" fill="#fff" stroke="#2563eb" strokeWidth="2" />
                        </g>
                    );
                })}
                <circle cx={hq.x} cy={hq.y} r="8" fill="#f97316" stroke="#fff" strokeWidth="2.5" />
            </svg>
            {CITIES.map((c) => {
                const p = project(c.at);
                return (
                    <span key={c.name} className={`absolute text-xs font-medium leading-none text-slate-100 whitespace-nowrap [text-shadow:0_0_3px_#0f172a,0_0_3px_#0f172a] ${c.small ? 'hidden sm:block' : ''} ${SIDE[c.side]}`} style={{ left: pct(p.x, VIEW.w), top: pct(p.y, VIEW.h) }}>
                        {c.name}
                    </span>
                );
            })}
            <span className="absolute -translate-x-full -translate-y-1/2 -ml-3 text-sm font-bold leading-none text-white whitespace-nowrap" style={{ left: pct(hq.x, VIEW.w), top: pct(hq.y, VIEW.h) }}>
                Bhilwara
            </span>
        </div>
    </div>
);
