import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import {
  MapPin,
  Mail,
  Phone,
  MessageCircle,
  Globe,
  ArrowLeft,
  Share2,
  CheckCircle2,
  Instagram,
  Twitter,
  Facebook,
  Store,
  AlertCircle,
} from 'lucide-react';

export const StorefrontView: React.FC = () => {
  const { businesses, activeStoreSlug, setCurrentView, showToast, currentUser } = useApp();

  const business = useMemo(
    () => businesses.find((b) => b.slug === activeStoreSlug),
    [businesses, activeStoreSlug]
  );

  const [activeCategory, setActiveCategory] = useState<string>('All');

  if (!business) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-md space-y-4 shadow-sm">
          <Store className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-2xl font-bold text-[#0B1329]">Storefront Not Found</h1>
          <p className="text-sm text-slate-600">
            The digital storefront address you requested does not match any active listing in the mall.
          </p>
          <button
            type="button"
            onClick={() => setCurrentView('explore')}
            className="px-6 py-2.5 rounded-lg bg-[#0B1329] text-white text-sm font-semibold"
          >
            Explore Businesses
          </button>
        </div>
      </div>
    );
  }

  const isOwnerOrAdmin =
    currentUser?.role === 'admin' ||
    (currentUser?.role === 'tenant' && currentUser.businessId === business.id);

  if (business.status !== 'approved' && !isOwnerOrAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-md space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-[#9F6F09] mx-auto" />
          <h1 className="text-2xl font-bold text-[#0B1329]">Storefront Pending Review</h1>
          <p className="text-sm text-slate-600">
            This business listing is currently undergoing verification or is inactive.
          </p>
          <button
            type="button"
            onClick={() => setCurrentView('explore')}
            className="px-6 py-2.5 rounded-lg bg-[#0B1329] text-white text-sm font-semibold"
          >
            Back to Directory
          </button>
        </div>
      </div>
    );
  }

  const isFullStorefront = business.rentalPlanId === 'plan-full' || business.rentalPlanName === 'Full Storefront';

  const productCategories = useMemo(() => {
    const cats = new Set(business.products.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, [business.products]);

  const visibleProducts = useMemo(() => {
    const items = business.products.filter((p) =>
      activeCategory === 'All' ? true : p.category === activeCategory
    );
    return isFullStorefront ? items : items.slice(0, 5);
  }, [business.products, activeCategory, isFullStorefront]);

  const handleWhatsAppInquiry = (itemName?: string) => {
    const text = itemName
      ? `Hello ${business.name}, I saw "${itemName}" on your Tutorsem Digital Mall storefront and would like more information.`
      : `Hello ${business.name}, I found your storefront on Tutorsem Digital Mall and would like to make an inquiry.`;
    const digits = (business.whatsapp || business.phone).replace(/[^0-9]/g, '');
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareStore = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(`Copied /store/${business.slug} link`);
    } catch {
      showToast(`Store URL: /store/${business.slug}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <button
              type="button"
              onClick={() => setCurrentView('explore')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#0B1329] hover:text-[#9F6F09] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Explore Businesses</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="truncate max-w-[180px] sm:max-w-none">{business.name}</span>
          </div>

          <button
            type="button"
            onClick={handleShareStore}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-[#9F6F09]" />
            <span>Share Store</span>
          </button>
        </div>
      </div>

      {/* Preview Warning if Unapproved (for owner/admin) */}
      {business.status !== 'approved' && (
        <div className="bg-amber-50 border-b border-amber-200 py-2.5 px-4 text-center text-xs font-medium text-amber-900">
          Preview Mode: This storefront status is currently <strong>{business.status}</strong> and is not yet visible to public shoppers.
        </div>
      )}

      {/* Full Storefront Cover Banner */}
      {isFullStorefront ? (
        <div className="relative h-60 sm:h-80 w-full bg-[#0B1329] overflow-hidden">
          <SafeImage
            src={business.coverBanner}
            alt={`${business.name} banner`}
            fallbackLabel={business.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1329]/80 via-[#0B1329]/25 to-transparent" />
        </div>
      ) : (
        <div className="h-24 bg-[#0B1329]" />
      )}

      {/* Storefront Header Card */}
      <div className={`max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 relative ${isFullStorefront ? '-mt-20' : '-mt-12'} mb-10`}>
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 border-white shadow-md flex items-center justify-center overflow-hidden shrink-0"
              style={{ backgroundColor: business.brandColor || '#0B1329' }}
            >
              {business.logo ? (
                <SafeImage src={business.logo} alt={`${business.name} logo`} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-extrabold text-[#F3C95B]">
                  {business.logoInitials}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329]">
                  {business.name}
                </h1>
                {business.isVerified && business.status === 'approved' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified Brand</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600">
                <span className="font-semibold text-[#9F6F09]">{business.departmentName}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {business.address}, {business.state}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs text-slate-500">/store/{business.slug}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleWhatsAppInquiry()}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Contact via WhatsApp</span>
            </button>
            <a
              href={`tel:${business.phone}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-[#0B1329] font-semibold text-sm transition-colors"
            >
              <Phone className="w-4 h-4 text-[#9F6F09]" />
              <span>Call Business</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Business Info & Contacts */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
              <h2 className="text-base font-bold text-[#0B1329] pb-3 border-b border-slate-100">
                Business Information
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{business.description}</p>
              <div className="pt-2 text-xs text-slate-500">
                Space Type: <span className="font-semibold text-[#0B1329]">{business.rentalPlanName}</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h2 className="text-base font-bold text-[#0B1329] pb-3 border-b border-slate-100">
                Direct Contact Details
              </h2>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#9F6F09] shrink-0" />
                  <span className="tabular-nums">{business.phone}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#9F6F09] shrink-0" />
                  <span className="truncate">{business.email}</span>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#9F6F09] shrink-0 mt-0.5" />
                  <span>
                    {business.address}, {business.state}, Nigeria
                  </span>
                </li>
              </ul>

              {/* Social Media Links */}
              {(business.socials.website ||
                business.socials.instagram ||
                business.socials.twitter ||
                business.socials.facebook) && (
                <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                  {business.socials.website && (
                    <a
                      href={business.socials.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#9F6F09]" />
                      <span>Website</span>
                    </a>
                  )}
                  {business.socials.instagram && (
                    <a
                      href={business.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      <Instagram className="w-3.5 h-3.5 text-[#9F6F09]" />
                      <span>Instagram</span>
                    </a>
                  )}
                  {business.socials.twitter && (
                    <a
                      href={business.socials.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      <Twitter className="w-3.5 h-3.5 text-[#9F6F09]" />
                      <span>X / Twitter</span>
                    </a>
                  )}
                  {business.socials.facebook && (
                    <a
                      href={business.socials.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      <Facebook className="w-3.5 h-3.5 text-[#9F6F09]" />
                      <span>Facebook</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Business Gallery Pictures */}
            {business.galleryImages.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <h2 className="text-base font-bold text-[#0B1329] pb-3 border-b border-slate-100">
                  Business Gallery
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {(isFullStorefront ? business.galleryImages : business.galleryImages.slice(0, 5)).map(
                    (img, i) => (
                      <div key={i} className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        <SafeImage src={img} alt={`${business.name} gallery ${i + 1}`} className="w-full h-full object-cover" />
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </aside>

          {/* Right Column: Products & Services Showcase */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-[#0B1329]">
                  {isFullStorefront ? 'Products & Services Catalog' : 'Featured Business Offerings'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Contact {business.name} directly to confirm availability and delivery.
                </p>
              </div>

              {isFullStorefront && productCategories.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-lg">
                  {productCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                        activeCategory === cat
                          ? 'bg-[#0B1329] text-white'
                          : 'text-slate-600 hover:text-[#0B1329]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {visibleProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {visibleProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                        <SafeImage
                          src={prod.image}
                          alt={prod.name}
                          fallbackLabel={prod.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="p-5 space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-semibold text-[#9F6F09] uppercase tracking-wide">
                            {prod.category}
                          </span>
                          <span>{prod.isAvailable ? 'Available' : 'Out of Stock'}</span>
                        </div>
                        <h3 className="text-base font-bold text-[#0B1329]">{prod.name}</h3>
                        <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {prod.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-lg font-extrabold text-[#0B1329] tabular-nums">
                        ₦{prod.price.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleWhatsAppInquiry(prod.name)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-xs font-semibold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#E0AD2B]" />
                        <span>Inquire Directly</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
                <Store className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="text-lg font-bold text-[#0B1329]">No Products Listed Yet</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  This business has not added products to its catalog yet. Use the WhatsApp or phone buttons to inquire directly.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
