import React from 'react';
import { Facebook, Twitter, Linkedin, Instagram, Youtube, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FOOTER_LINKS, LOGO_URL } from '../constants';
import { SITE, Fact, LANDLINE, MOBILE, MOBILE_ALT, telHref, displayPhone, formatDate, ADDRESS_LINE_1, ADDRESS_LINE_2 } from '../config/site';

const profileIcon = (url: string) => {
   const host = url.toLowerCase();
   if (host.includes('facebook.')) return { Icon: Facebook, name: 'Facebook' };
   if (host.includes('linkedin.')) return { Icon: Linkedin, name: 'LinkedIn' };
   if (host.includes('instagram.')) return { Icon: Instagram, name: 'Instagram' };
   if (host.includes('youtube.')) return { Icon: Youtube, name: 'YouTube' };
   if (host.includes('twitter.') || host.includes('x.com')) return { Icon: Twitter, name: 'X (Twitter)' };
   return { Icon: Globe, name: 'Profile' };
};

export const Footer: React.FC = () => {
   return (
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* CTA Banner */}
            <div className="text-center mb-16 pb-12 border-b border-slate-800 min-h-[160px] flex flex-col justify-center">
               <h2 className="text-2xl text-white font-bold mb-2">Ready to Streamline Your Pharma Procurement?</h2>
               <p className="text-slate-400 mb-0 text-sm">Connect with Balaji Pharma today for reliable supply and service in Rajasthan.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
               <div className="col-span-1 md:col-span-1">
                  <div className="flex items-center gap-4 mb-6">
                     <img
                        src={LOGO_URL}
                        alt="Balaji Pharma"
                        width="97"
                        height="126"
                        className="h-20 w-auto object-contain bg-white/5 rounded-xl p-1"
                     />
                     <div className="flex flex-col">
                        <span className="text-2xl font-extrabold text-white leading-none tracking-tight">
                           Balaji Pharma
                        </span>
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mt-1">
                           Wholesalers & Distributors
                        </span>
                     </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                     Your trusted wholesale medical supplier in {SITE.address.city}, ensuring quality healthcare products reach every doorstep since <Fact value={SITE.foundingYear} label="founding year" />.
                  </p>

                  {/* Licences block: every value comes from site.config.json */}
                  <div className="mt-5">
                     <h3 className="text-white font-semibold mb-2 text-sm uppercase tracking-wider">Licences</h3>
                     <dl className="text-xs space-y-1">
                        <div><dt className="inline opacity-70">GSTIN: </dt><dd className="inline font-mono"><Fact value={SITE.gstin} label="GSTIN" /></dd></div>
                        <div><dt className="inline opacity-70">Drug Licence (Form 20B): </dt><dd className="inline font-mono"><Fact value={SITE.licences.form20B} label="20B number" /></dd></div>
                        <div><dt className="inline opacity-70">Drug Licence (Form 21B): </dt><dd className="inline font-mono"><Fact value={SITE.licences.form21B} label="21B number" /></dd></div>
                        <div><dt className="inline opacity-70">Drug Licence valid until: </dt><dd className="inline"><Fact value={formatDate(SITE.licences.drugLicenceValidUntil)} label="drug licence expiry" /></dd></div>
                        <div><dt className="inline opacity-70">FSSAI Licence: </dt><dd className="inline font-mono"><Fact value={SITE.licences.fssai} label="FSSAI number" /></dd></div>
                        <div><dt className="inline opacity-70">FSSAI valid until: </dt><dd className="inline"><Fact value={formatDate(SITE.licences.fssaiValidUntil)} label="FSSAI expiry" /></dd></div>
                     </dl>
                  </div>
               </div>

               <div>
                  <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
                  <ul className="space-y-2 text-sm">
                     {FOOTER_LINKS.map((link, idx) => {
                        const isInternal = link.href.startsWith('/');
                        return (
                           <li key={idx}>
                              {isInternal ? (
                                 <Link to={link.href} className="hover:text-white transition-colors">{link.label}</Link>
                              ) : (
                                 <a href={link.href} className="hover:text-white transition-colors">{link.label}</a>
                              )}
                           </li>
                        );
                     })}
                  </ul>
               </div>

               <div>
                  <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact Info</h3>
                  <ul className="space-y-3 text-sm">
                     <li><Fact value={ADDRESS_LINE_1} label="street address" /></li>
                     <li>{ADDRESS_LINE_2}{!SITE.address.postalCode && <> <Fact label="PIN code" /></>}</li>
                     <li>{LANDLINE ? <a href={telHref(LANDLINE)} className="hover:text-white">{displayPhone(LANDLINE)}</a> : <Fact label="landline" />}</li>
                     <li>{MOBILE ? <a href={telHref(MOBILE)} className="hover:text-white">{displayPhone(MOBILE)}</a> : <Fact label="mobile number" />}</li>
                     {MOBILE_ALT && <li><a href={telHref(MOBILE_ALT)} className="hover:text-white">{displayPhone(MOBILE_ALT)}</a></li>}
                     <li>{SITE.email ? <a href={`mailto:${SITE.email}`} className="hover:text-white">{SITE.email}</a> : <Fact label="email" />}</li>
                  </ul>
               </div>

               <div>
                  <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Social</h3>
                  <div className="flex space-x-4">
                     {SITE.profileUrls.length === 0 && <Fact label="profile URLs" />}
                     {SITE.profileUrls.map((url) => {
                        const { Icon, name } = profileIcon(url);
                        return (
                           <a key={url} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Balaji Pharma on ${name}`} className="hover:text-white transition-colors">
                              <Icon size={20} />
                           </a>
                        );
                     })}
                  </div>
               </div>
            </div>

            <div className="border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
               <p>&copy; {new Date().getFullYear()} Balaji Pharma. All rights reserved.
                  <span className="mx-2 hidden md:inline">|</span>
                  <Link to="/privacy-policy" className="hover:text-white mx-2 block md:inline">Privacy Policy</Link>
                  <span className="mx-2 hidden md:inline">|</span>
                  <Link to="/terms-of-service" className="hover:text-white mx-2 block md:inline">Terms of Sale</Link>
                  <span className="mx-2 hidden md:inline">|</span>
                  <Link to="/returns-policy" className="hover:text-white mx-2 block md:inline">Returns Policy</Link>
               </p>
               <p className="mt-2 text-xs opacity-60">Proudly serving Rajasthan since <Fact value={SITE.foundingYear} label="founding year" />.</p>
            </div>
         </div>
      </footer>
   );
};