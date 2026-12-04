import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { HERO_MALL_IMAGE } from '../data/mockData';
import { BusinessCard } from '../components/BusinessCard';
import { SafeImage } from '../components/SafeImage';
import { ContactSection } from '../components/ContactSection';
import {
  Search,
  ArrowRight,
  Building2,
  ChevronRight,
  Shirt,
  Laptop,
  Utensils,
  GraduationCap,
  Building,
  Sparkles,
  Briefcase,
  Music,
  Store,
  CheckCircle2,
  Globe,
  Users,
  SlidersHorizontal,
  LayoutGrid,
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const {
    setCurrentView,
    businesses,
    departments,
    openStorefront,
    setSelectedDepartmentFilter,
    globalSearchQuery,
    setGlobalSearchQuery,
    setIsAuthModalOpen,
    setAuthModalDefaultTab,
    isSupabaseConnected,
  } = useApp();

  const [localSearch, setLocalSearch] = useState(globalSearchQuery);

  const approvedBusinesses = useMemo(
    () => businesses.filter((b) => b.status === 'approved'),
    [businesses]
  );

  const featuredBusinesses = useMemo(
    () => approvedBusinesses.filter((b) => b.isFeatured).slice(0, 6),
    [approvedBusinesses]
  );

  const uniqueStatesCount = useMemo(() => {
    const states = new Set(approvedBusinesses.map((b) => b.state.trim()).filter(Boolean));
    return states.size;
  }, [approvedBusinesses]);

  const verifiedCount = useMemo(
    () => approvedBusinesses.filter((b) => b.isVerified).length,
    [approvedBusinesses]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalSearchQuery(localSearch.trim());
    setSelectedDepartmentFilter(null);
    setCurrentView('explore');
  };

  const getDepartmentIcon = (iconName: string) => {
    const cls = 'w-5 h-5 text-[#9F6F09] group-hover:text-[#0B1329] transition-colors';
    switch (iconName) {
      case 'Shirt':
        return <Shirt className={cls} />;
      case 'Laptop':
        return <Laptop className={cls} />;
      case 'Utensils':
        return <Utensils className={cls} />;
      case 'GraduationCap':
        return <GraduationCap className={cls} />;
      case 'Building':
        return <Building className={cls} />;
      case 'Sparkles':
        return <Sparkles className={cls} />;
      case 'Briefcase':
        return <Briefcase className={cls} />;
      case 'Music':
        return <Music className={cls} />;
      default:
        return <Store className={cls} />;
    }
  };

  return (
    <div className="bg-white text-slate-900">
      {/* Hero Section */}
      <section className="bg-[#0B1329] text-white border-b border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#E0AD2B]">
                Nigerian Digital Commercial Complex · Nigeria &amp; Overseas
              </p>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.1] text-white text-balance">
                The Marketplace Where Businesses Find Their Space.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Discover businesses, explore products and services, and connect with trusted brands across Nigeria and overseas. Headquartered in Nigeria.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white p-2 rounded-xl shadow-lg max-w-2xl"
              >
                <div className="flex items-center flex-1 px-3 py-1.5">
                  <Search className="w-5 h-5 text-slate-400 mr-2.5 shrink-0" />
                  <input
                    type="text"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    placeholder="Search businesses, products, Nigerian states, or overseas..."
                    aria-label="Search businesses in Tutorsem Digital Mall"
                    className="w-full bg-transparent text-slate-900 placeholder-slate-500 text-sm focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Search Mall
                </button>
              </form>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setGlobalSearchQuery('');
                    setSelectedDepartmentFilter(null);
                    setCurrentView('explore');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329] font-bold text-sm transition-colors"
                >
                  <span>Explore Businesses</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView('rent-space')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/25 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
                >
                  <Building2 className="w-4 h-4 text-[#E0AD2B]" />
                  <span>Rent a Space</span>
                </button>
              </div>
            </div>

            {/* Right Architectural Visual */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl aspect-[16/10] lg:aspect-[4/3] bg-[#131F42]">
                <SafeImage
                  src={HERO_MALL_IMAGE}
                  alt="Tutorsem Digital Mall commercial atrium architecture"
                  fallbackLabel="Tutorsem Digital Mall"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1329]/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-slate-200">
                  <span className="font-semibold text-white">Verified Nigerian Storefronts</span>
                  <span className="text-[#E0AD2B] font-medium">Direct Owner Contact</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Strip (Real Computed Figures with Honest Demo Labeling) */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isSupabaseConnected
                ? 'Live Marketplace Overview'
                : 'Sample Marketplace Directory Figures (Demo Data)'}
            </h2>
            {!isSupabaseConnected && (
              <span className="text-xs text-slate-500">
                Counts reflect active demonstration directory records
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] tabular-nums">
                {approvedBusinesses.length}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                Active Businesses
              </div>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] tabular-nums">
                {departments.length}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                Commercial Departments
              </div>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] tabular-nums">
                {uniqueStatesCount}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                States Covered
              </div>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#9F6F09] tabular-nums">
                {verifiedCount}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                Verified Sellers
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9F6F09]">
                Mall Wings & Categories
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] mt-1.5">
                Browse Commercial Departments
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('departments')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1329] hover:text-[#9F6F09] transition-colors"
            >
              <span>View All Departments</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {departments.map((dept) => {
              const deptCount = approvedBusinesses.filter((b) => b.departmentId === dept.id).length;
              return (
                <div
                  key={dept.id}
                  onClick={() => {
                    setSelectedDepartmentFilter(dept.id);
                    setGlobalSearchQuery('');
                    setCurrentView('explore');
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDepartmentFilter(dept.id);
                      setCurrentView('explore');
                    }
                  }}
                  className="group p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#C89214] hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200/70 group-hover:bg-[#E0AD2B] flex items-center justify-center mb-4 transition-colors">
                      {getDepartmentIcon(dept.iconName)}
                    </div>
                    <h3 className="text-base font-bold text-[#0B1329] group-hover:text-[#9F6F09] transition-colors">
                      {dept.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {dept.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium tabular-nums">
                      {deptCount} {deptCount === 1 ? 'business' : 'businesses'}
                    </span>
                    <span className="font-semibold text-[#0B1329] group-hover:text-[#9F6F09] inline-flex items-center gap-1">
                      <span>Explore</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Storefronts Section */}
      <section className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9F6F09]">
                Curated Brand Showrooms
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] mt-1.5">
                Featured Storefronts
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedDepartmentFilter(null);
                setGlobalSearchQuery('');
                setCurrentView('explore');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1329] hover:text-[#9F6F09] transition-colors"
            >
              <span>Explore Directory</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {featuredBusinesses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {featuredBusinesses.map((biz) => (
                <BusinessCard key={biz.id} business={biz} onViewStore={openStorefront} />
              ))}
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center">
              <p className="text-sm text-slate-600">
                No featured storefronts are currently highlighted. Browse all approved listings in the directory.
              </p>
              <button
                type="button"
                onClick={() => setCurrentView('explore')}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#0B1329] text-white text-xs font-semibold"
              >
                Explore Businesses
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Business Owner Promotion Section */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="bg-[#0B1329] text-white rounded-3xl p-8 sm:p-12 lg:p-14 border border-white/10 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B]">
                  Digital Commercial Real Estate
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
                  Your Business Deserves a Space.
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  Move beyond scattered social links. Rent an official digital space inside TUTORSEM DIGITAL MALL and give customers a dedicated, trustworthy showroom to discover your brand and reach you directly.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalDefaultTab('register');
                      setIsAuthModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329] font-bold text-sm transition-colors"
                  >
                    <span>Rent a Space</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentView('rent-space')}
                    className="px-6 py-3.5 rounded-lg border border-white/20 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
                  >
                    Compare Rental Options
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <Globe className="w-5 h-5 text-[#E0AD2B]" />
                  <h3 className="text-sm font-bold text-white">Create your business presence</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Launch a clean listing or dedicated storefront URL under Nigeria's digital mall.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <Users className="w-5 h-5 text-[#E0AD2B]" />
                  <h3 className="text-sm font-bold text-white">Reach more customers</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Appear in department browsing, state filters, and directory search across Nigeria.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <SlidersHorizontal className="w-5 h-5 text-[#E0AD2B]" />
                  <h3 className="text-sm font-bold text-white">Manage your storefront</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Update descriptions, business photos, and contact numbers anytime from your dashboard.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <LayoutGrid className="w-5 h-5 text-[#E0AD2B]" />
                  <h3 className="text-sm font-bold text-white">Display products & services</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Showcase pricing and service galleries with direct WhatsApp and phone inquiries.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Contact Section */}
      <ContactSection />
    </div>
  );
};
