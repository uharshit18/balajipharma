import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, Mail, ShieldCheck, Quote } from 'lucide-react';
import { SITE, Fact, LANDLINE, MOBILE, telHref, waLink, displayPhone, formatDate } from '../config/site';

// Homepage close: one testimonial, a contact band (id="contact" keeps /#contact links working) and a thin
// "licensed and compliant" strip. All quotes and numbers come from site.config.json.
export const Testimonials: React.FC = () => {
  const quote = SITE.testimonials[0];
  return (
    <section aria-labelledby="contact-title" className="py-10 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-6 lg:gap-10 items-stretch">
        <figure className="rounded-card bg-surface-alt border border-line p-5 md:p-8 flex flex-col">
          <Quote size={28} className="text-brandBlue mb-4" aria-hidden="true" />
          {quote ? (
            <>
              <blockquote className="text-base md:text-xl text-ink leading-relaxed flex-1">"{quote.quote}"</blockquote>
              <figcaption className="mt-5 text-sm">
                <span className="block font-semibold text-ink">{quote.author}</span>
                <span className="block text-muted">{quote.role}</span>
              </figcaption>
            </>
          ) : (
            <Fact label="testimonials - add real, permitted quotes to site.config.json" />
          )}
        </figure>

        <div id="contact" className="rounded-card bg-surface-dark text-white p-5 md:p-8 flex flex-col">
          <h2 id="contact-title" className="text-2xl md:text-3xl font-bold mb-2">Need a quote or a large order?</h2>
          <p className="text-slate-300 mb-6">
            Call or message us, {SITE.openingHours.days.length === 6 ? 'Monday to Saturday' : 'during business hours'}, {SITE.openingHours.opens}–{SITE.openingHours.closes}.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <a href={waLink('Hi Balaji Pharma, I need a quote.')} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-control bg-[#1a7f42] hover:bg-[#166b37] font-semibold">
              <MessageCircle size={20} aria-hidden="true" /> WhatsApp
            </a>
            <a href={telHref(MOBILE || LANDLINE)} className="inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-control bg-white text-ink hover:bg-slate-100 font-semibold">
              <Phone size={20} aria-hidden="true" /> {displayPhone(MOBILE || LANDLINE)}
            </a>
            <Link to="/contact" className="sm:col-span-2 inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-control border border-white/20 hover:bg-white/10 font-semibold">
              <Mail size={20} aria-hidden="true" /> Send an enquiry
            </Link>
          </div>
          <Link to="/compliance" className="mt-auto pt-6 inline-flex items-center gap-2 min-h-11 text-sm text-slate-300 hover:text-white">
            <ShieldCheck size={16} className="text-teal-400" aria-hidden="true" />
            Licensed and compliant: drug licence 20B/21B valid to <Fact value={formatDate(SITE.licences.drugLicenceValidUntil)} label="drug licence expiry" />
          </Link>
        </div>
      </div>
    </section>
  );
};
