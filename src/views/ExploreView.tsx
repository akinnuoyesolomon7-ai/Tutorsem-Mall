import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BusinessCard } from '../components/BusinessCard';
import { Search, Store, RotateCcw, CheckCircle2 } from 'lucide-react';

export const ExploreView: React.FC = () => {
  const {
    businesses,
    departments,
    selectedDepartmentFilter,
    setSelectedDepartmentFilter,
    globalSearchQuery,
    setGlobalSearchQuery,
    openStorefront,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState(globalSearchQuery);
  const [selectedDept, setSelectedDept] = useState<string>(selectedDepartmentFilter || 'all');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedPlanType, setSelectedPlanType] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'updated'>('recent');
  const [isFiltering, setIsFiltering] = useState<boolean>(false);

  useEffect(() => {
    setSearchTerm(globalSearchQuery);
  }, [globalSearchQuery]);

  useEffect(() => {
    setSelectedDept(selectedDepartmentFilter || 'all');
  }, [selectedDepartmentFilter]);

  const approvedBusinesses = useMemo(
    () => businesses.filter((b) => b.status === 'approved'),
    [businesses]
  );

  const availableStates = useMemo(() => {
    const set = new Set(approvedBusinesses.map((b) => b.state).filter(Boolean));
    return Array.from(set).sort();
  }, [approvedBusinesses]);

  const triggerFilterTransition = () => {
    setIsFiltering(true);
    setTimeout(() => setIsFiltering(false), 160);
  };

  const filteredBusinesses = useMemo(() => {
    return approvedBusinesses
      .filter((biz) => {
        const q = searchTerm.trim().toLowerCase();
        const matchesSearch =
          !q ||
          biz.name.toLowerCase().includes(q) ||
          biz.description.toLowerCase().includes(q) ||
          biz.departmentName.toLowerCase().includes(q) ||
          biz.state.toLowerCase().includes(q) ||
          biz.products.some((p) => p.name.toLowerCase().includes(q));

        const matchesDept = selectedDept === 'all' || biz.departmentId === selectedDept;
        const matchesState = selectedState === 'all' || biz.state === selectedState;
        const matchesPlan =
          selectedPlanType === 'all' ||
          (selectedPlanType === 'full' && biz.rentalPlanId === 'plan-full') ||
          (selectedPlanType === 'basic' && biz.rentalPlanId === 'plan-basic');
        const matchesVerified = !verifiedOnly || biz.isVerified;

        return matchesSearch && matchesDept && matchesState && matchesPlan && matchesVerified;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'updated') {
          return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [approvedBusinesses, searchTerm, selectedDept, selectedState, selectedPlanType, verifiedOnly, sortBy]);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedDept !== 'all' ||
    selectedState !== 'all' ||
    selectedPlanType !== 'all' ||
    verifiedOnly;

  const clearAllFilters = () => {
    triggerFilterTransition();
    setSearchTerm('');
    setGlobalSearchQuery('');
    setSelectedDept('all');
    setSelectedDepartmentFilter(null);
    setSelectedState('all');
    setSelectedPlanType('all');
    setVerifiedOnly(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Page Header */}
      <section className="bg-[#0B1329] text-white border-b border-white/10 py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B]">
            Business Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
            Explore Businesses
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
            Search approved brands across Nigeria and overseas, filter by commercial department or location, and open dedicated storefronts.
          </p>
        </div>
      </section>

      {/* Main Directory Area */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
        {/* Filter & Search Toolbar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            {/* Search Input */}
            <div className="md:col-span-4 relative">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setGlobalSearchQuery(e.target.value);
                }}
                placeholder="Search business name, product, or city..."
                aria-label="Search businesses"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#0B1329]"
              />
            </div>

            {/* Department Filter */}
            <div className="md:col-span-3">
              <select
                value={selectedDept}
                onChange={(e) => {
                  triggerFilterTransition();
                  setSelectedDept(e.target.value);
                  setSelectedDepartmentFilter(e.target.value === 'all' ? null : e.target.value);
                }}
                aria-label="Filter by department"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Location / State Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedState}
                onChange={(e) => {
                  triggerFilterTransition();
                  setSelectedState(e.target.value);
                }}
                aria-label="Filter by location"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
              >
                <option value="all">All Locations</option>
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Business Type / Plan */}
            <div className="md:col-span-3">
              <select
                value={selectedPlanType}
                onChange={(e) => {
                  triggerFilterTransition();
                  setSelectedPlanType(e.target.value);
                }}
                aria-label="Filter by storefront type"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
              >
                <option value="all">All Space Types</option>
                <option value="full">Full Storefronts</option>
                <option value="basic">Basic Business Listings</option>
              </select>
            </div>
          </div>

          {/* Secondary Filter Controls & Sorting */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  triggerFilterTransition();
                  setVerifiedOnly((prev) => !prev);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  verifiedOnly
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 ${verifiedOnly ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>Verified Businesses Only</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9F6F09] hover:text-[#0B1329] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                Showing {filteredBusinesses.length} of {approvedBusinesses.length} listings
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recent' | 'name' | 'updated')}
                aria-label="Sort businesses"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0B1329]"
              >
                <option value="recent">Recently Added</option>
                <option value="name">Business Name (A–Z)</option>
                <option value="updated">Most Recently Updated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading State Skeleton */}
        {isFiltering ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/9] bg-slate-200" />
                <div className="p-6 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-5 bg-slate-200 rounded w-2/3" />
                  <div className="h-4 bg-slate-200 rounded w-full" />
                  <div className="h-4 bg-slate-200 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : approvedBusinesses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <Store className="w-10 h-10 text-slate-400 mx-auto" />
            <h2 className="text-xl font-bold text-[#0B1329]">No Businesses Available Yet</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Approved storefronts will appear here once business registrations are verified by mall administration.
            </p>
          </div>
        ) : filteredBusinesses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredBusinesses.map((biz) => (
              <BusinessCard key={biz.id} business={biz} onViewStore={openStorefront} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 mx-auto">
              <Store className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1329]">No Matching Businesses Found</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              No approved businesses matched your current search or filter combination. Try clearing filters to view the full directory.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-5 py-2.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-sm font-semibold transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
