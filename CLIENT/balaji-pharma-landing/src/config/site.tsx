import React from 'react';
import raw from '../../site.config.json';
import { track } from '../utils/analytics';

// Business facts come ONLY from site.config.json. An empty value renders as a
// visible TODO so missing facts are obvious, never silently invented.

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
}

type Raw = typeof raw;
export const SITE = raw as Omit<Raw, 'testimonials' | 'profileUrls' | 'openingHours'> & {
  testimonials: Testimonial[];
  profileUrls: string[];
  openingHours: { days: string[]; opens: string; closes: string };
};

export const todoText = (label: string) => `TODO: ${label}`;

// Convention in site.config.json: "" = not known yet (show a TODO); null = decided not to show (render nothing).

/** Plain-text value, "TODO: label" when blank, or "" when the fact is null (decided not to show). */
export const factText = (value: string | null | undefined, label: string) =>
  value === null ? '' : value ? value : todoText(label);

/** Visible value, an amber TODO badge when blank, or nothing when null (decided not to show). Use in JSX. */
export const Fact: React.FC<{ value?: string | null; label: string }> = ({ value, label }) =>
  value === null ? null : value ? (
    <>{value}</>
  ) : (
    <span
      className="inline-block rounded bg-amber-200 px-1 font-mono text-[0.85em] font-semibold text-amber-900"
      title="Fill this in site.config.json"
    >
      {todoText(label)}
    </span>
  );

/** "+91 9XXXX XXXXX" for Indian mobiles, "+91 <STD><number>" for landlines. Input must be E.164. */
export const displayPhone = (e164: string) => {
  if (!e164) return '';
  const digits = e164.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) {
    const local = digits.slice(2);
    return /^[6-9]/.test(local) ? `+91 ${local.slice(0, 5)} ${local.slice(5)}` : `+91 ${local}`;
  }
  return e164;
};

export const MOBILE = SITE.phones.mobile;
export const LANDLINE = SITE.phones.landline;
export const MOBILE_ALT = SITE.phones.mobileAlt;
export const WHATSAPP = SITE.phones.whatsapp || SITE.phones.mobile;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2029-12-08" -> "8 Dec 2029" (fixed format, same in every browser); returns input unchanged if not ISO. */
export const formatDate = (iso: string | null | undefined) => {
  if (!iso) return iso ?? '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : iso;
};

/** Brands whose prices are kept off the website (site.config.json hidePricesFor). */
export const pricesHidden = (brandSlug: string) => SITE.hidePricesFor.includes(brandSlug);

/** tel: link in E.164, or a "#todo" anchor when the number is not set. */
export const telHref = (e164: string) => (e164 ? `tel:${e164}` : '#todo-phone');

/** WhatsApp click-to-chat link, or "#todo" when no WhatsApp/mobile number is set. */
export const waLink = (text?: string) => {
  const digits = WHATSAPP.replace(/\D/g, '');
  if (!digits) return '#todo-whatsapp';
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};

/** For buttons that open WhatsApp from code: opens the chat, or shows a visible TODO. */
export const openWhatsApp = (text: string) => {
  const url = waLink(text);
  if (url.startsWith('#')) {
    window.alert(todoText('WhatsApp number - set phones.whatsapp or phones.mobile in site.config.json'));
    return;
  }
  track('click_whatsapp', { link_url: 'wa.me' });
  window.open(url, '_blank');
};

/** ISO time -> "12 Dec 2026, 3:01 pm IST" (fixed format and time zone, same on server and browser). */
export const formatDateTimeIST = (iso: string | null | undefined) => {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return '';
  const d = new Date(t + 5.5 * 3600 * 1000); // shift to IST, then read the UTC fields
  const h = d.getUTCHours();
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${h % 12 || 12}:${mm} ${h < 12 ? 'am' : 'pm'} IST`;
};

/** "16+" years in business, derived from foundingYear; blank when the year is unknown. */
export const yearsInBusiness = () =>
  SITE.foundingYear ? `${new Date().getFullYear() - Number(SITE.foundingYear)}+` : '';

/** Absolute URL on the canonical host, e.g. absoluteUrl('/about'). */
export const absoluteUrl = (path = '/') => `${SITE.siteUrl}${path.startsWith('/') ? path : `/${path}`}`;

const a = SITE.address;
export const ADDRESS_LINE_1 = [a.line1, a.area].filter(Boolean).join(', ');
export const ADDRESS_LINE_2 = [a.city, [a.region, a.postalCode].filter(Boolean).join(' ')].filter(Boolean).join(', ');

/** Organisation JSON-LD built only from facts that are filled in. */
export const organisationSchema = () => {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WholesaleStore',
    name: SITE.name,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/assets/LOGO.png'),
    image: absoluteUrl('/assets/LOGO.png'),
    address: {
      '@type': 'PostalAddress',
      ...(a.line1 || a.area ? { streetAddress: ADDRESS_LINE_1 } : {}),
      addressLocality: a.city,
      addressRegion: a.region,
      ...(a.postalCode ? { postalCode: a.postalCode } : {}),
      addressCountry: a.country,
    },
  };
  if (LANDLINE || MOBILE) schema.telephone = LANDLINE || MOBILE;
  if (SITE.email) schema.email = SITE.email;
  if (SITE.foundingYear) schema.foundingDate = SITE.foundingYear;
  if (SITE.geo.latitude && SITE.geo.longitude) {
    schema.geo = { '@type': 'GeoCoordinates', latitude: SITE.geo.latitude, longitude: SITE.geo.longitude };
  }
  if (SITE.openingHours.days.length && SITE.openingHours.opens && SITE.openingHours.closes) {
    schema.openingHoursSpecification = {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: SITE.openingHours.days,
      opens: SITE.openingHours.opens,
      closes: SITE.openingHours.closes,
    };
  }
  if (SITE.profileUrls.length) schema.sameAs = SITE.profileUrls;
  if (SITE.gstin) schema.identifier = { '@type': 'PropertyValue', propertyID: 'GSTIN', value: SITE.gstin };
  return schema;
};
