import React from 'react';
import { Business } from '../types';
import { SafeImage } from './SafeImage';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';

interface BusinessCardProps {
  business: Business;
  onViewStore: (slug: string) => void;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business, onViewStore }) => {
  return (
    <article
      onClick={() => onViewStore(business.slug)}
      className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#C89214]/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col cursor-pointer h-full"
    >
      {/* 16:9 Uniform Cover Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        <SafeImage
          src={business.coverBanner}
          alt={`${business.name} cover showcase`}
          fallbackLabel={business.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1329]/70 via-[#0B1329]/15 to-transparent" />
      </div>

      {/* Card Content */}
      <div className="p-6 pt-0 flex-1 flex flex-col">
        {/* Logo + Verification Row */}
        <div className="flex items-end justify-between -mt-7 relative z-10 mb-4">
          <div
            className="w-14 h-14 rounded-xl border-2 border-white shadow-md flex items-center justify-center overflow-hidden shrink-0"
            style={{ backgroundColor: business.brandColor || '#0B1329' }}
          >
            {business.logo ? (
              <SafeImage src={business.logo} alt={`${business.name} logo`} className="w-full h-full object-cover" />
            ) : (
              <span className="text-base font-bold tracking-tight text-[#F3C95B]">
                {business.logoInitials}
              </span>
            )}
          </div>

          {business.isVerified && business.status === 'approved' && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified</span>
            </span>
          )}
        </div>

        {/* Quiet Metadata Line (Zero-Pill Discipline) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 mb-1.5">
          <span className="text-[#9F6F09] font-semibold">{business.departmentName}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400" />
            {business.state}
          </span>
        </div>

        {/* Business Name */}
        <h3 className="text-lg font-bold text-[#0B1329] group-hover:text-[#9F6F09] transition-colors line-clamp-1">
          {business.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed flex-1">
          {business.description}
        </p>

        {/* Footer Action */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500 tabular-nums">
            <span className="font-semibold text-slate-800">{business.products.length}</span>{' '}
            {business.products.length === 1 ? 'listing' : 'listings'}
            <span className="mx-1.5 text-slate-300">|</span>
            <span>{business.rentalPlanName === 'Full Storefront' ? 'Storefront' : 'Basic Listing'}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewStore(business.slug);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1329] text-white text-xs font-semibold hover:bg-[#131F42] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Store</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E0AD2B]" />
          </button>
        </div>
      </div>
    </article>
  );
};
