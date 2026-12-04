import React from 'react';
import { useApp } from '../context/AppContext';
import { HERO_MALL_IMAGE } from '../data/mockData';
import { SafeImage } from '../components/SafeImage';
import { ContactSection } from '../components/ContactSection';
import { ShieldCheck, Users, Globe, ArrowRight } from 'lucide-react';

export const AboutView: React.FC = () => {
  const { setCurrentView, setIsAuthModalOpen, setAuthModalDefaultTab } = useApp();

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <section className="bg-[#0B1329] text-white border-b border-white/10 py-14">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B]">
            About TUTORSEM DIGITAL MALL
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mt-2 max-w-3xl text-balance">
            Recreating the Nigerian Commercial Shopping Complex Online
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 max-w-2xl leading-relaxed">
            Headquartered in Nigeria and serving businesses across Nigeria and overseas, TUTORSEM DIGITAL MALL provides structured digital spaces where brands establish credible storefronts and connect directly with customers.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329]">
              Built for Customers, Business Owners, and Mall Governance
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Just as a physical shopping plaza organizes shops by wings and floors, TUTORSEM DIGITAL MALL organizes Nigerian enterprises into clear commercial departments—from Fashion & Clothing to Technology, Food, Education, Real Estate, and Professional Services.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Customers browse verified business listings without checkout friction and speak directly with store owners via phone or WhatsApp.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentView('explore')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-sm font-semibold transition-colors"
              >
                <span>Explore Businesses</span>
                <ArrowRight className="w-4 h-4 text-[#E0AD2B]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModalDefaultTab('register');
                  setIsAuthModalOpen(true);
                }}
                className="px-6 py-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-[#0B1329] text-sm font-semibold transition-colors"
              >
                Rent a Space
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
              <SafeImage
                src={HERO_MALL_IMAGE}
                alt="Tutorsem Digital Mall architecture"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 pt-6 border-t border-slate-200">
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <ShieldCheck className="w-6 h-6 text-[#9F6F09]" />
            <h3 className="text-lg font-bold text-[#0B1329]">Verified Directory Standards</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every tenant application undergoes administrative approval before public listing, maintaining marketplace trust.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <Users className="w-6 h-6 text-[#9F6F09]" />
            <h3 className="text-lg font-bold text-[#0B1329]">Direct Owner Communication</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Buyers connect straight to business owners via WhatsApp, phone, and email to arrange orders and services.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <Globe className="w-6 h-6 text-[#9F6F09]" />
            <h3 className="text-lg font-bold text-[#0B1329]">Nigeria &amp; Overseas Reach</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Head office in Nigeria with dedicated storefront URLs supporting brands operating nationwide and overseas.
            </p>
          </div>
        </div>
      </div>

      <ContactSection />
    </div>
  );
};
