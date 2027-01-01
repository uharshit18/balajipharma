import React from 'react';
import { Truck, ThermometerSnowflake, Building, Pill, Syringe, ShieldCheck, Award, FileBadge, CheckCircle, Building2, CalendarRange, Users, FileCheck, TrendingUp } from 'lucide-react';
import { m } from 'framer-motion';
import { fadeInUp, staggerContainer } from '../utils/animations';
import { SITE, Fact, yearsInBusiness } from '../config/site';

export const BusinessDetails: React.FC = () => {
  const details = [
    // Values come from site.config.json; blank ones render as a visible TODO.
    { label: "Business Name", value: SITE.name, todo: "business name", subtext: "Wholesale & Dist.", icon: Building2 },
    { label: "Est. Year", value: SITE.foundingYear, todo: "founding year", subtext: yearsInBusiness() ? `${yearsInBusiness()} Years Serving` : "Years Serving", icon: CalendarRange },
    { label: "Team", value: SITE.claims.teamSize, todo: "team size", subtext: "Dedicated Staff", icon: Users },
    { label: "GST No", value: SITE.gstin, todo: "GSTIN", subtext: "Govt. Compliant", icon: FileCheck },
    { label: "Ann. Turnover", value: SITE.claims.annualTurnover, todo: "turnover", subtext: "Consistent Growth", icon: TrendingUp }
  ];

  const services = [
    { label: "Wholesale", value: "Bulk Supply", icon: Truck },
    { label: "Cold Chain", value: "Temp. Control", icon: ThermometerSnowflake },
    { label: "Institutional", value: "Hospital Supply", icon: Building },
    { label: "Critical Care", value: "Life Saving", icon: Pill },
    { label: "Wide Range", value: "Generic Meds", icon: Syringe }
  ];

  return (
    <section className="relative py-12 md:py-20 bg-[#0B1120] overflow-hidden">
      {/* Background - Technical Lines Pattern */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}>
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0B1120_100%)] pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section 1: Corporate Profile - Compact Grid */}
        <div className="mb-8 md:mb-12">
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10 md:mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Corporate Profile</h2>
            <div className="h-1 w-16 bg-brandBlue mx-auto rounded-full mb-4"></div>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
              Connecting supply roots to delivery in Rajasthan{yearsInBusiness() ? ` for ${yearsInBusiness()} years` : ''}.
            </p>
          </m.div>

          <m.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-2 lg:grid-cols-none lg:grid-flow-col lg:auto-cols-fr gap-3 md:gap-6"
          >
            {details.filter((item) => item.value !== null).map((item, index) => (
              <m.div
                key={index}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                className={`group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4 md:p-6 hover:bg-slate-800/80 hover:border-brandBlue/30 transition-all duration-300 text-center flex flex-col justify-center items-center ${index === details.length - 1 ? 'col-span-2 lg:col-span-1' : ''}`}
              >
                <div className="mb-2 p-2 rounded-full bg-slate-800/50 group-hover:bg-brandBlue/20 transition-colors">
                  <item.icon className="w-5 h-5 text-slate-400 group-hover:text-brandBlue transition-colors" />
                </div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 md:mb-2 group-hover:text-brandBlue transition-colors">
                  {item.label}
                </h3>
                <p className="text-sm min-[400px]:text-base md:text-lg font-bold text-white mb-1 whitespace-nowrap leading-tight">
                  <Fact value={item.value} label={item.todo} />
                </p>
                <p className="text-xs font-medium text-slate-400">
                  {item.subtext}
                </p>
              </m.div>
            ))}
          </m.div>


          {/* New Section: Compliance & Quality Badges */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 md:mt-10"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 px-1">
              <div className="text-center md:text-left">
                <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-brandBlue" />
                  Compliance & Certifications
                </h3>
              </div>
              <div className="bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs font-bold text-green-400 uppercase tracking-widest">Fully Compliant</span>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-none lg:grid-flow-col lg:auto-cols-fr gap-3 md:gap-6">
              {/* Badge 1: Drug License */}
              <m.div
                whileHover={{ y: -5 }}
                className="group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4 md:p-6 hover:bg-slate-800/80 hover:border-blue-500/30 transition-all duration-300 flex flex-col items-center text-center"
              >
                <div className="mb-3 p-3 rounded-full bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                  <FileBadge className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Drug License</h3>
                <div className="text-sm md:text-base font-bold text-white mb-0.5">20B & 21B</div>
                <div className="text-xs text-slate-400">Rajasthan Govt. Approved</div>
              </m.div>

              {/* Badge 2: FSSAI */}
              <m.div
                whileHover={{ y: -5 }}
                className="group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4 md:p-6 hover:bg-slate-800/80 hover:border-orange-500/30 transition-all duration-300 flex flex-col items-center text-center"
              >
                <div className="mb-3 p-3 rounded-full bg-orange-500/10 group-hover:bg-orange-500/20 transition-colors">
                  <CheckCircle className="w-6 h-6 text-orange-400" />
                </div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">FSSAI License</h3>
                <div className="text-sm md:text-base font-bold text-white mb-0.5"><Fact value={SITE.licences.fssai} label="FSSAI number" /></div>
                <div className="text-xs text-slate-400">Food Safety India</div>
              </m.div>

              {/* Badge 3: ISO (hidden when certifications.iso9001 is null) */}
              {SITE.certifications.iso9001 !== null && (
              <m.div
                whileHover={{ y: -5 }}
                className="group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4 md:p-6 hover:bg-slate-800/80 hover:border-purple-500/30 transition-all duration-300 flex flex-col items-center text-center"
              >
                <div className="mb-3 p-3 rounded-full bg-purple-500/10 group-hover:bg-purple-500/20 transition-colors">
                  <Award className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Quality Standard</h3>
                <div className="text-sm md:text-base font-bold text-white mb-0.5">{SITE.certifications.iso9001 ? 'ISO 9001:2015' : <Fact label="ISO 9001 certificate" />}</div>
                <div className="text-xs text-slate-400">Certified Operations</div>
              </m.div>
              )}

              {/* Badge 4: Make in India */}
              <m.div
                whileHover={{ y: -5 }}
                className="group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4 md:p-6 hover:bg-slate-800/80 hover:border-emerald-500/30 transition-all duration-300 flex flex-col items-center text-center"
              >
                <div className="mb-3 p-3 rounded-full bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Sourcing</h3>
                <div className="text-sm md:text-base font-bold text-white mb-0.5">100% Genuine</div>
                <div className="text-xs text-slate-400">Direct from Company</div>
              </m.div>
            </div>
          </m.div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent my-8 md:my-12"></div>

        {/* Section 2: Our Services - Compact Cards */}
        <div>
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10 md:mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Core Services</h2>
            <div className="h-1 w-16 bg-emerald-500 mx-auto rounded-full mb-4"></div>
          </m.div>

          <m.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-6"
          >
            {services.map((item, index) => (
              <m.div
                key={index}
                variants={fadeInUp}
                whileHover={{ y: -5 }}
                className={`group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4 md:p-6 hover:bg-slate-800/80 hover:border-emerald-500/30 transition-all duration-300 flex flex-col items-center text-center ${index === services.length - 1 ? 'col-span-2 lg:col-span-1' : ''}`}
              >
                <div className="mb-3 md:mb-4 p-3 rounded-full bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
                  <item.icon size={24} strokeWidth={1.5} />
                </div>
                <h3 className="text-sm md:text-base font-bold text-white mb-1 leading-tight">
                  {item.value}
                </h3>
                <p className="text-xs text-slate-400 uppercase tracking-wider">
                  {item.label}
                </p>
              </m.div>
            ))}
          </m.div>
        </div>

      </div>
    </section>
  );
};