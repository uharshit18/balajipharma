import React, { useState } from 'react';
import { Pause, Play, ArrowRight } from 'lucide-react';
import { SITE, Fact } from '../config/site';
import { Link } from 'react-router-dom';
import { getOptimizedLogoUrl } from '../utils/imageProxy';

// slug = the brand's data file in data/brands (its page URL); logo = the copy in public/brands.
type ShowcaseBrand = { name: string; slug: string; logo: string };

// Equal tiles: every logo sits in the same box at the same height.
const BrandCard: React.FC<{ brand: ShowcaseBrand; hidden?: boolean }> = ({ brand, hidden = false }) => (
  <Link
    to={`/wholesale-medicines/pharmaceutical-brands/${brand.slug}`}
    tabIndex={hidden ? -1 : undefined}
    aria-hidden={hidden || undefined}
    aria-label={hidden ? undefined : `${brand.name} price list`}
    className="flex-none w-36 h-20 md:w-44 md:h-24 flex items-center justify-center p-3 bg-white rounded-card border border-line hover:border-blue-200 hover:shadow-raised transition-shadow duration-base"
  >
    <img
      src={getOptimizedLogoUrl(brand.logo, 200)}
      alt=""
      width="160"
      height="64"
      loading="lazy"
      decoding="async"
      className="max-h-12 md:max-h-14 max-w-full w-auto object-contain"
    />
  </Link>
);

export const BrandShowcase: React.FC = () => {
  // ... brands array ...
  const allBrands: ShowcaseBrand[] = [
    // Original Brands
    { name: "Sun Pharma", slug: "sun-pharmaceutical-price-list", logo: "/brands/sun_pharmaceutical.png" },
    { name: "Dr. Reddy’s", slug: "dr-reddy-price-list", logo: "/brands/dr_reddy.png" },
    { name: "Cipla", slug: "cipla-price-list", logo: "/brands/cipla.png" },
    { name: "Mankind", slug: "mankind-price-list", logo: "/brands/mankind_pharma.png" },
    { name: "Zydus", slug: "zydus-cadila-healthcare-price-list", logo: "/brands/zydus_cadila_healthcare.png" },
    { name: "Torrent", slug: "torrent-pharma-price-list", logo: "/brands/torrent_pharma.png" },
    { name: "Glenmark", slug: "glenmark-price-list", logo: "/brands/glenmark_pharma.png" },
    { name: "Abbott", slug: "abbott-price-list", logo: "/brands/abbott_pharma.png" },
    { name: "GSK", slug: "glaxosmithkline-price-list", logo: "/brands/glaxosmithkline.jpg" },
    { name: "Pfizer", slug: "pfizer-price-list", logo: "/brands/pfizer.png" },
    { name: "Intas", slug: "intas-price-list", logo: "/brands/intas_pharmaceuticals.jpg" },
    { name: "Aristo", slug: "aristo-price-list", logo: "/brands/aristo_pharma.png" },

    // New Brands
    { name: "Kepler Healthcare", slug: "kepler-price-list", logo: "/brands/kepler_pharma.png" },
    { name: "Svizera", slug: "svizera-price-list", logo: "/brands/svizera_healthcare.jpg" },
    { name: "Blue Cross", slug: "blucross-price-list", logo: "/brands/blucross_pharma.jpg" },
    { name: "Healing Pharma", slug: "healing-pharma-india-ltd-price-list", logo: "/brands/healing_pharma_india_ltd.png" },
    { name: "Cachet Pharma", slug: "cachet-price-list", logo: "/brands/cachet_pharmaceuticals.png" },
    { name: "Unimarck Pharma", slug: "unimarck-price-list", logo: "/brands/unimarck_pharma.png" },
    { name: "Indchemie Health", slug: "indchemie-price-list", logo: "/brands/indchemie.jpg" },
    { name: "Canixa Lifesciences", slug: "canixa-price-list", logo: "/brands/canixa_pharma.png" },
    { name: "Ind-Swift", slug: "indswift-price-list", logo: "/brands/indswift_laboratories.jpg" },
    { name: "Lincoln Pharma", slug: "lincoln-price-list", logo: "/brands/lincoln_pharma.png" },
    { name: "Kenmed Pharma", slug: "kenmed-pharma-pvt-ltd-price-list", logo: "/brands/kenmed_pharma_pvt_ltd.jpg" },
    { name: "Innovcare", slug: "innovcare-price-list", logo: "/brands/innovcare_pharma.png" },
    { name: "West Coast Pharma", slug: "westcost-price-list", logo: "/brands/westcost_pharma.png" },
    { name: "Comed", slug: "comed-price-list", logo: "/brands/comed_pharmaceuticals.jpg" }
  ];

  const [paused, setPaused] = useState(false);

  return (
    <section id="brands" aria-labelledby="brands-title" className="py-10 md:py-20 bg-surface-alt border-y border-line overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 id="brands-title" className="text-2xl md:text-4xl font-bold text-ink mb-2">Leading brands we supply</h2>
          <p className="text-muted max-w-2xl">
            Genuine stock from <Fact value={SITE.counts.brands} label="brand count" /> pharmaceutical companies. Tap a logo for its price list.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-control border border-line bg-white text-sm font-semibold text-ink hover:border-brandBlue motion-reduce:hidden"
          >
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            {paused ? 'Play' : 'Pause'}
          </button>
          <Link to="/wholesale-medicines-rajasthan" className="inline-flex items-center gap-1 h-11 px-4 rounded-control bg-ink text-white text-sm font-semibold hover:bg-slate-800">
            See all brands <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* One auto-scrolling strip; it pauses on hover, on keyboard focus and with the Pause button.
          With reduced motion it does not move and can be scrolled sideways instead. */}
      <div className="group relative motion-reduce:overflow-x-auto">
        <div className="absolute left-0 inset-y-0 w-12 md:w-32 z-10 bg-gradient-to-r from-surface-alt to-transparent pointer-events-none motion-reduce:hidden" aria-hidden="true" />
        <div className="absolute right-0 inset-y-0 w-12 md:w-32 z-10 bg-gradient-to-l from-surface-alt to-transparent pointer-events-none motion-reduce:hidden" aria-hidden="true" />
        <div
          className={`flex w-max gap-4 px-4 animate-strip group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none ${paused ? '[animation-play-state:paused]' : ''}`}
        >
          {allBrands.map((brand) => (
            <BrandCard key={`a-${brand.slug}`} brand={brand} />
          ))}
          {/* Second copy makes the loop seamless; hidden from screen readers and the keyboard */}
          {allBrands.map((brand) => (
            <span key={`b-${brand.slug}`} className="contents motion-reduce:hidden">
              <BrandCard brand={brand} hidden />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
