import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Store, MapPin, ArrowRight } from 'lucide-react';
import { SITE, Fact } from '../config/site';
import { RajasthanMap } from './RajasthanMap';

const CITIES = [
    { name: 'Bhilwara (HQ)', path: '/pharma-distributor-bhilwara' },
    { name: 'Jaipur', path: '/pharma-distributor-jaipur' },
    { name: 'Udaipur', path: '/pharma-distributor-udaipur' },
    { name: 'Jodhpur', path: '/pharma-distributor-jodhpur' },
    { name: 'Kota', path: '/pharma-distributor-kota' },
    { name: 'Ajmer', path: '/pharma-distributor-ajmer' },
    { name: 'Chittorgarh', path: '/pharma-distributor-chittorgarh' },
    { name: 'Kishangarh', path: '/pharma-distributor-kishangarh' },
    { name: 'Beawar', path: '/pharma-distributor-beawar' },
    { name: 'Bundi', path: '/pharma-distributor-bundi' },
];

// Coverage: the Rajasthan map, city pages and the two customer segments.
export const CoverageArea: React.FC = () => (
    <section id="coverage" aria-labelledby="coverage-title" className="py-10 md:py-20 bg-surface-alt border-y border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* The map shows the cities linked beside it: shown from tablet width up, to keep phones short */}
            <div className="hidden sm:block order-2 lg:order-1 h-96 lg:h-[460px] rounded-card bg-surface-dark p-3 shadow-raised">
                <RajasthanMap />
            </div>

            <div className="order-1 lg:order-2">
                <h2 id="coverage-title" className="text-2xl md:text-4xl font-bold text-ink mb-2">Supplying across Rajasthan</h2>
                <p className="text-muted mb-6">From our {SITE.address.city} warehouse to chemists and hospitals in every major district.</p>

                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted mb-3">Cities we serve</h3>
                <ul className="flex flex-wrap gap-2 mb-8">
                    {CITIES.map((city) => (
                        <li key={city.path}>
                            <Link to={city.path} className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-control bg-white border border-line text-sm font-medium text-ink hover:border-brandBlue hover:text-brandBlue transition-colors duration-fast">
                                <MapPin size={14} className="text-muted" aria-hidden="true" /> {city.name}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="grid sm:grid-cols-2 gap-3">
                    <Link to="/medical-distributor/pharmaceutical-wholesale-retailers" className="group flex items-start gap-3 p-4 rounded-card bg-white border border-line hover:border-brandBlue transition-colors duration-fast">
                        <span className="w-10 h-10 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center shrink-0" aria-hidden="true"><Store size={20} /></span>
                        <span>
                            <span className="block font-bold text-ink group-hover:text-brandBlue">Retail chemists</span>
                            <span className="block text-sm text-muted"><Fact value={SITE.counts.retailers} label="retailer count" /> pharmacies, credit for regular retailers. <ArrowRight size={14} className="inline" aria-hidden="true" /></span>
                        </span>
                    </Link>
                    <Link to="/medical-distributor/hospital-pharmaceutical-supply" className="group flex items-start gap-3 p-4 rounded-card bg-white border border-line hover:border-brandBlue transition-colors duration-fast">
                        <span className="w-10 h-10 rounded-full bg-brandLight text-brandBlue flex items-center justify-center shrink-0" aria-hidden="true"><Building2 size={20} /></span>
                        <span>
                            <span className="block font-bold text-ink group-hover:text-brandBlue">Hospitals and nursing homes</span>
                            <span className="block text-sm text-muted">Supply for institutional buyers. <ArrowRight size={14} className="inline" aria-hidden="true" /></span>
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    </section>
);
