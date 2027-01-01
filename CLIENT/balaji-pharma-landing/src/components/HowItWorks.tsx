import React from 'react';
import { Link } from 'react-router-dom';
import { Search, ClipboardList, Send, ArrowRight } from 'lucide-react';
import { SITE, factText } from '../config/site';

// Three steps from "what do I need?" to "order sent".
export const HowItWorks: React.FC = () => {
    const steps = [
        { icon: Search, title: 'Search', text: `Find medicines by name or brand across ${factText(SITE.counts.products, 'product count')} products.` },
        { icon: ClipboardList, title: 'Add to your order list', text: 'Set quantities as you browse. The list stays saved until you send it.' },
        { icon: Send, title: 'Send on WhatsApp', text: 'Add your shop name and drug licence number and send. We confirm availability and dispatch.' },
    ];
    return (
        <section aria-labelledby="how-title" className="py-10 md:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-10">
                    <div>
                        <h2 id="how-title" className="text-2xl md:text-4xl font-bold text-ink mb-2">How ordering works</h2>
                        <p className="text-muted max-w-xl">No app to install. Approved retailers also see trade rates and live stock after logging in.</p>
                    </div>
                    <Link to="/wholesale-medicines-rajasthan" className="hidden md:inline-flex items-center gap-1 min-h-11 text-sm font-semibold text-brandBlue hover:underline whitespace-nowrap">
                        Browse the catalogue <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </div>
                <ol className="grid md:grid-cols-3 gap-3 md:gap-6">
                    {steps.map(({ icon: Icon, title, text }, i) => (
                        <li key={title} className="flex md:block gap-4 rounded-card border border-line bg-surface-alt p-4 md:p-6">
                            <div className="flex items-center gap-3 md:mb-3 shrink-0">
                                <span className="w-10 h-10 rounded-full bg-brandLight text-brandBlue flex items-center justify-center" aria-hidden="true">
                                    <Icon size={20} />
                                </span>
                                <span className="hidden md:inline text-xs font-semibold uppercase tracking-wide text-muted">Step {i + 1}</span>
                            </div>
                            <div>
                                <h3 className="text-base md:text-lg font-bold text-ink mb-1"><span className="md:hidden">{i + 1}. </span>{title}</h3>
                                <p className="text-sm text-muted leading-relaxed">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};
