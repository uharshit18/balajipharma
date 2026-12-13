import React from 'react';
import { Link } from 'react-router-dom';
import { getOptimizedLogoUrl } from '../utils/imageProxy';

// slug = the brand's data file in data/brands (its page URL); logo = the copy in public/brands.
type ShowcaseBrand = { name: string; slug: string; logo: string };

interface BrandCardProps {
  brand: ShowcaseBrand;
}

const BrandCard: React.FC<BrandCardProps> = ({ brand }) => {
  // Logic to enlarge specific small logos
  const shouldScaleUp = brand.name.includes("Indchemie") || brand.name.includes("Unimarck");

  // Optimize: Resize to 200px width (retina ready for 100px display) and webp
  const optimizedLogo = getOptimizedLogoUrl(brand.logo, 200);

  return (
    <Link to={`/wholesale-medicines/pharmaceutical-brands/${brand.slug}`} className="block">
      <div className="w-[180px] h-28 mx-6 flex-shrink-0 flex items-center justify-center p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all duration-300 group cursor-pointer">
        <img
          src={optimizedLogo}
          alt={`${brand.name} Logo`}
          width="200"
          height="100" // Estimated ratio
          loading="lazy"
          className={`h-16 w-auto object-contain transition-all duration-300 mix-blend-multiply opacity-90 hover:opacity-100 hover:scale-110 ${shouldScaleUp ? 'scale-[1.6] hover:scale-[1.7]' : ''}`}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            target.parentElement!.innerHTML = `<div class="text-xs font-bold text-slate-600 text-center uppercase">${brand.name}</div>`;
          }}
        />
      </div>
    </Link>
  );
};

const MarqueeRow: React.FC<{ brands: ShowcaseBrand[], reverse?: boolean }> = ({ brands, reverse = false }) => {
  return (
    <div className="flex overflow-hidden select-none w-full mb-8">
      <div className={`flex shrink-0 items-center justify-around min-w-full gap-12 ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}>
        {brands.map((brand, idx) => (
          <BrandCard key={`a-${idx}`} brand={brand} />
        ))}
      </div>
      <div className={`flex shrink-0 items-center justify-around min-w-full gap-12 ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}>
        {brands.map((brand, idx) => (
          <BrandCard key={`b-${idx}`} brand={brand} />
        ))}
      </div>
    </div>
  );
};

export const BrandShowcase: React.FC = () => {
  // ... brands array ...
  const allBrands: ShowcaseBrand[] = [
    // Original Brands
    { name: "Sun Pharma", slug: "sun-pharmaceutical-price-list", logo: "/brands/sun_pharmaceutical.png" },
    { name: "Dr. Reddy’s", slug: "dr-reddy-price-list", logo: "/brands/dr_reddy.png" },
    { name: "Cipla", slug: "cipla-price-list", logo: "/brands/cipla.png" },
    { name: "Mankind", slug: "mankind-price-list", logo: "/brands/mankind_pharma.png" },
    { name: "Zydus", slug: "zydus-cadila-healthcare-price-list", logo: "/brands/zydus_cadila_healthcare.png" },
    { name: "Torrent", slug: "torrent-price-list", logo: "/brands/torrent_pharma.png" },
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

  // Split brands into two even rows
  const midPoint = Math.ceil(allBrands.length / 2);
  const row1 = allBrands.slice(0, midPoint);
  const row2 = allBrands.slice(midPoint);

  return (
    <section id="brands" className="py-20 bg-slate-50 border-y border-gray-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Authorized Distributors for Leading Brands</h2>
        <div className="h-1.5 w-24 bg-brandBlue mx-auto rounded-full mb-6"></div>
        <p className="text-slate-600 max-w-2xl mx-auto text-lg">
          We are the authorized stockists in Rajasthan for over 100+ reputable pharmaceutical manufacturers, ensuring 100% genuine products for your pharmacy.
        </p>
      </div>

      {/* Marquee Container */}
      <div className="relative w-full group">
        {/* Gradient Masks */}
        <div className="absolute left-0 top-0 bottom-0 w-24 md:w-48 z-10 bg-gradient-to-r from-slate-50 to-transparent pointer-events-none"></div>
        <div className="absolute right-0 top-0 bottom-0 w-24 md:w-48 z-10 bg-gradient-to-l from-slate-50 to-transparent pointer-events-none"></div>

        <MarqueeRow brands={row1} />
        <MarqueeRow brands={row2} reverse />

      </div>

      <div className="mt-8 text-center relative z-20">
        <p className="text-sm font-semibold text-slate-500 bg-white inline-block px-6 py-2 rounded-full border border-gray-200 shadow-sm">
          Supplying to Bhilwara, Jaipur, Udaipur, and all major cities...
        </p>
      </div>
    </section>
  );
};