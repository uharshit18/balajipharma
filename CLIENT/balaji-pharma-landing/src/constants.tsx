import { NavItem, FeatureItem, FooterLink } from './types';
import { SITE, MOBILE, factText, displayPhone, waLink, yearsInBusiness } from './config/site';

export const LOGO_URL = "/assets/LOGO.webp";
// Contact facts come from site.config.json (shown as "TODO: ..." while blank).
export const PHONE_DISPLAY = factText(displayPhone(MOBILE), 'mobile number');
export const EMAIL_CONTACT = factText(SITE.email, 'email');

export const EMAILJS_CONFIG = {
  SERVICE_ID: "service_bq7pvoc",
  TEMPLATE_ID: "template_kilyrum",
  PUBLIC_KEY: "etZx6pbhS5bDeM0BR",
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Brands', href: '/wholesale-medicines-rajasthan' },
  { label: 'Contact', href: '/contact' },
];

export const FEATURES: FeatureItem[] = [
  {
    title: 'Top Wholesale Medical Supplier',
    description: `Recognized as a premier wholesale medical supplier in Rajasthan, we stock ${factText(SITE.counts.brands, 'brand count')} reputable brands to meet every pharmacy and hospital requirement with precision.`,
    icon: 'box',
    stats: [
      { value: factText(SITE.counts.brands, 'brand count'), label: 'Top Brands' },
      { value: factText(SITE.counts.products, 'product count'), label: 'Products' },
    ],
  },
  {
    title: 'Genuine Stock & Quality',
    description: `Based in ${SITE.address.city}, we are trusted pharma distributors guaranteeing 100% authentic medicines sourced directly from manufacturers.`,
    icon: 'shield',
    stats: [
      { value: factText(yearsInBusiness(), 'founding year'), label: 'Years of Trust' },
      { value: '100%', label: 'Authentic' },
    ],
  },
  {
    title: 'Fast Delivery Across Rajasthan',
    description: 'Our robust network ensures rapid delivery of healthcare products across Rajasthan, specifically serving Bhilwara and surrounding districts.',
    icon: 'truck',
    stats: [
      { value: factText(SITE.counts.retailers, 'retailer count'), label: 'Retailers' },
      { value: '24h', label: 'Dispatch' },
    ],
  },
];

// Testimonials live in site.config.json ("testimonials") so only real, permitted quotes appear.

export const FOOTER_LINKS: FooterLink[] = [
  { label: 'Our Brands', href: '/wholesale-medicines-rajasthan' },
  { label: 'About Us', href: '/about' },
  { label: 'Compliance & Licenses', href: '/compliance' },
  { label: 'Contact Support', href: '/contact' },
  { label: 'Place Order', href: waLink() },
];