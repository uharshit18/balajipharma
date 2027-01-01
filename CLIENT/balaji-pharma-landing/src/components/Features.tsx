import React from 'react';
import { Package, ShieldCheck, Truck } from 'lucide-react';
import { FEATURES } from '../constants';
import { FeatureItem } from '../types';

export const Features: React.FC = () => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'box': return <Package className="w-5 h-5 text-brandBlue" />;
      case 'shield': return <ShieldCheck className="w-5 h-5 text-brandBlue" />;
      case 'truck': return <Truck className="w-5 h-5 text-brandBlue" />;
      default: return <Package className="w-5 h-5 text-brandBlue" />;
    }
  };

  return (
    <section aria-labelledby="why-title" className="py-10 md:py-20 bg-white border-t border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 md:mb-10">
          <h2 id="why-title" className="text-2xl md:text-4xl font-bold text-ink mb-2">Why retailers choose us</h2>
          <p className="text-muted max-w-2xl">
            Partner with Balaji Pharma, your dedicated <strong>pharma distributors in Bhilwara</strong>, for uncompromised quality, genuine stock, and seamless service.
          </p>
        </div>

        {/* Phones: a row you swipe sideways (keeps the page short); larger screens: three columns. */}
        <div
          className="flex md:grid md:grid-cols-3 gap-3 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-px-4 sm:scroll-px-6 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 pb-2"
          role="region"
          aria-label="Reasons to choose Balaji Pharma (swipe for more)"
          tabIndex={0}
        >
          {FEATURES.map((feature: FeatureItem, idx) => (
            <div key={idx} className="flex-none w-[85%] sm:w-[60%] md:w-auto snap-start bg-white p-5 md:p-6 rounded-card border border-line shadow-rest">
              <div className="mb-4 bg-brandLight w-10 h-10 rounded-full flex items-center justify-center" aria-hidden="true">
                {getIcon(feature.icon)}
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">{feature.title}</h3>
              <p className="text-muted mb-5 text-sm leading-relaxed">
                {feature.description}
              </p>

              <div className="flex items-center justify-between border-t border-line pt-4">
                {feature.stats.map((stat, sIdx) => (
                  <div key={sIdx} className={`${sIdx === 1 ? 'text-right' : 'text-left'}`}>
                    <div className="text-2xl font-bold text-ink tabular-nums">{stat.value}</div>
                    <div className="text-xs text-muted font-medium uppercase tracking-wide">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};