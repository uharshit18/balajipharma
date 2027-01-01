import React from 'react';
import SEOHead from '../components/SEOHead';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { CityOrderPanel } from '../components/CityOrderPanel';
import { SITE, Fact, telHref, MOBILE } from '../config/site';
import { WAREHOUSE_PHOTO } from '../utils/heroPhoto';

export const UdaipurCity: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50">
            <SEOHead
                title="Pharma Distributor in Udaipur, Rajasthan | Wholesale Medicines | Balaji Pharma"
                description={`Balaji Pharma is a pharmaceutical distributor serving Udaipur, Rajasthan, supplying hospitals, medical colleges and retailers in the City of Lakes${SITE.counts.brands ? ` with ${SITE.counts.brands} brands` : ''}.`}
                keywords="Pharmaceutical distributor Udaipur, Wholesale medicine Udaipur, Pharma stockist Udaipur, Medical supplier Udaipur, Medicine distributor Rajasthan"
                canonicalPath="/pharma-distributor-udaipur"
            />

            {/* City Hero */}
            <section className="relative pt-32 pb-20 bg-slate-900 overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                    <img {...WAREHOUSE_PHOTO} alt="" fetchPriority="high" className="w-full h-full object-cover" />
                </div>
                <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
                    <span className="inline-block py-1 px-3 rounded-full bg-blue-900/50 border border-blue-500/30 text-blue-300 text-sm font-semibold mb-4">
                        <MapPin className="inline w-4 h-4 mr-1 mb-0.5" /> Serving Udaipur District
                    </span>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                        Trusted Pharmaceutical Distributor in <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Udaipur</span>
                    </h1>
                    <p className="text-lg text-slate-300 max-w-2xl mx-auto">
                        High-quality wholesale medicines for the City of Lakes. Timely supply for Udaipur's medical infrastructure.
                    </p>
                    <div className="mt-8">
                        <Link to="/wholesale-medicines-rajasthan" className="inline-block bg-brandBlue text-white font-bold py-4 px-10 rounded-full shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all transform hover:-translate-y-1">
                            Check Our Catalog
                        </Link>
                    </div>
                </div>
            </section>

            {/* Local Stats */}
            <section className="py-12 bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-none md:grid-flow-col md:auto-cols-fr gap-8">
                        <div className="text-center group hover:-translate-y-1 transition-transform duration-300">
                            <div className="text-2xl sm:text-3xl font-bold text-blue-600 mb-1">Standard</div>
                            <div className="text-xs text-slate-500 uppercase font-bold tracking-widest">Pricing</div>
                        </div>
                        {SITE.cityStats.udaipur.retailers !== null && (
                        <div className="text-center group hover:-translate-y-1 transition-transform duration-300">
                            <div className="text-2xl sm:text-3xl font-bold text-blue-600 mb-1"><Fact value={SITE.cityStats.udaipur.retailers} label="Udaipur retailers" /></div>
                            <div className="text-xs text-slate-500 uppercase font-bold tracking-widest">Retailers</div>
                        </div>
                        )}
                        {SITE.cityStats.udaipur.hospitals !== null && (
                        <div className="text-center group hover:-translate-y-1 transition-transform duration-300">
                            <div className="text-2xl sm:text-3xl font-bold text-blue-600 mb-1"><Fact value={SITE.cityStats.udaipur.hospitals} label="Udaipur hospitals" /></div>
                            <div className="text-xs text-slate-500 uppercase font-bold tracking-widest">Hospitals</div>
                        </div>
                        )}
                        <div className="text-center group hover:-translate-y-1 transition-transform duration-300">
                            <div className="text-2xl sm:text-3xl font-bold text-blue-600 mb-1">Full</div>
                            <div className="text-xs text-slate-500 uppercase font-bold tracking-widest">Stockist</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content Section */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">

                        {/* LEFT: Coverage Map Card */}
                        <div className="bg-white p-2 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
                            <div className="p-6 pb-4">
                                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <MapPin className="text-red-500" size={20} /> City of Lakes Coverage
                                </h2>
                            </div>

                            {/* Map Container */}
                            <div className="w-full h-64 bg-slate-100 rounded-xl overflow-hidden mb-6 border border-slate-200 mx-auto max-w-[95%]">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d116246.06943567406!2d73.61908226065586!3d24.60836566679264!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3967e56550d18225%3A0x675865f1a9a83444!2sUdaipur%2C%20Rajasthan!5e0!3m2!1sen!2sin!4v1625567987654"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen={true}
                                    loading="lazy"
                                    title="Balaji Pharma Udaipur Coverage"
                                ></iframe>
                            </div>

                            {/* Areas List */}
                            <div className="px-6 pb-6 space-y-4">
                                <div className="flex items-start gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600 font-bold text-sm">1</div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-sm">City Center</h4>
                                        <p className="text-xs text-slate-500 mt-1">Surajpole, Delhi Gate, Chetak Circle.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600 font-bold text-sm">2</div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-sm">Residential Zones</h4>
                                        <p className="text-xs text-slate-500 mt-1">Hiran Magri (Sec 3-14), Ashok Nagar.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600 font-bold text-sm">3</div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-sm">Expansion Areas</h4>
                                        <p className="text-xs text-slate-500 mt-1">Sukher, Madri Industrial Area, Bedla.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: Deeply Rooted Text content */}
                        <div className="sticky top-24 pt-8">
                            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
                                Deeply Rooted in Udaipur
                            </h2>
                            <div className="w-20 h-1.5 bg-blue-600 rounded-full mb-8"></div>

                            <div className="space-y-6 text-slate-600 text-lg leading-relaxed">
                                <p>
                                    Unwavering supply chain for Udaipur. From <strong className="text-slate-900">Delhi Gate</strong> to <strong className="text-slate-900">Hiran Magri</strong>, we provide critical care medicines to medical colleges and private hospitals.
                                </p>
                            </div>

                            <div className="mt-10">
                                <a
                                    href={telHref(MOBILE)}
                                    className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all hover:-translate-y-1 hover:shadow-xl"
                                >
                                    Join Our Udaipur Network
                                </a>
                            </div>
                            <CityOrderPanel city="Udaipur" />
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
};

export default UdaipurCity;
