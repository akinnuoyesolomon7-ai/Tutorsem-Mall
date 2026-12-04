import React from 'react';
import { useApp } from '../context/AppContext';
import { Check, Building2, ArrowRight, FileCheck2, ShieldCheck, Store, Phone, Mail, MessageCircle } from 'lucide-react';

export const RentSpaceView: React.FC = () => {
  const {
    rentalPlans,
    settings,
    setIsAuthModalOpen,
    setAuthModalDefaultTab,
    setAuthModalPreselectedPlan,
  } = useApp();

  const supportEmail = settings.supportEmail || 'tutorsemno1@gmail.com';
  const supportPhone = settings.supportPhone || '+234 911 527 5892';
  const digits = supportPhone.replace(/[^0-9]/g, '');
  const waNumber = digits.startsWith('234') ? digits : digits.startsWith('0') ? `234${digits.slice(1)}` : `234${digits}`;

  const handleSelectPlan = (planId: string) => {
    setAuthModalPreselectedPlan(planId);
    setAuthModalDefaultTab('register');
    setIsAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <section className="bg-[#0B1329] text-white border-b border-white/10 py-14">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 text-center max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B]">
            Commercial Tenancy Options
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mt-2 text-balance">
            Rent a Digital Space in the Mall
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed">
            Choose the tenancy plan that matches your business stage. Pricing and subscription durations are governed directly by platform administration.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-16">
        {/* Rental Plans Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {rentalPlans.map((plan) => {
            const isFull = plan.id === 'plan-full' || plan.name === 'Full Storefront';
            const hasConfiguredPrice = typeof plan.priceNGN === 'number' && plan.priceNGN > 0;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-8 sm:p-10 flex flex-col justify-between transition-all ${
                  isFull
                    ? 'bg-[#0B1329] text-white border border-[#E0AD2B]/60 shadow-xl'
                    : 'bg-white text-slate-900 border border-slate-200 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <p
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isFull ? 'text-[#E0AD2B]' : 'text-[#9F6F09]'
                        }`}
                      >
                        {plan.audienceLabel}
                      </p>
                      <h2 className="text-2xl font-extrabold mt-1">{plan.name}</h2>
                    </div>
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isFull ? 'bg-white/10 text-[#E0AD2B]' : 'bg-amber-50 text-[#9F6F09]'
                      }`}
                    >
                      <Building2 className="w-5 h-5" />
                    </div>
                  </div>

                  <p
                    className={`text-sm leading-relaxed mb-6 ${
                      isFull ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {plan.description}
                  </p>

                  {/* Admin-Configured Price & Duration */}
                  <div
                    className={`pb-6 mb-6 border-b ${
                      isFull ? 'border-white/15' : 'border-slate-200'
                    }`}
                  >
                    {hasConfiguredPrice ? (
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-4xl font-extrabold tabular-nums ${
                            isFull ? 'text-[#E0AD2B]' : 'text-[#0B1329]'
                          }`}
                        >
                          ₦{plan.priceNGN!.toLocaleString()}
                        </span>
                        <span
                          className={`text-sm font-medium tabular-nums ${
                            isFull ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          / {plan.durationDays || 30} days
                        </span>
                      </div>
                    ) : (
                      <div
                        className={`text-sm font-semibold ${
                          isFull ? 'text-[#E0AD2B]' : 'text-[#9F6F09]'
                        }`}
                      >
                        Pricing configured by Mall Administrator upon application
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 mb-8">
                    <h3
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isFull ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      Included Features
                    </h3>
                    <ul className="space-y-2.5">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isFull ? 'text-[#E0AD2B]' : 'text-emerald-600'
                            }`}
                          />
                          <span className={isFull ? 'text-slate-200' : 'text-slate-700'}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`w-full py-3.5 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2 ${
                    isFull
                      ? 'bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329]'
                      : 'bg-[#0B1329] hover:bg-[#131F42] text-white'
                  }`}
                >
                  <span>Apply for {plan.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* 4-Step Application Process */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm max-w-5xl mx-auto">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9F6F09]">
              Onboarding Workflow
            </p>
            <h2 className="text-2xl font-extrabold text-[#0B1329] mt-1">
              How Business Tenancy Works
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B1329] font-extrabold text-sm flex items-center justify-center tabular-nums">
                01
              </div>
              <h3 className="text-sm font-bold text-[#0B1329]">Submit Registration</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Complete your business details, department, location, and preferred rental option.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B1329] font-extrabold text-sm flex items-center justify-center tabular-nums">
                02
              </div>
              <h3 className="text-sm font-bold text-[#0B1329] flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-[#9F6F09]" />
                <span>Admin Review</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mall administrators verify your submission to keep directory listings trusted.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B1329] font-extrabold text-sm flex items-center justify-center tabular-nums">
                03
              </div>
              <h3 className="text-sm font-bold text-[#0B1329] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#9F6F09]" />
                <span>Manage Dashboard</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload business photos, add products or services, and configure direct WhatsApp links.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B1329] font-extrabold text-sm flex items-center justify-center tabular-nums">
                04
              </div>
              <h3 className="text-sm font-bold text-[#0B1329] flex items-center gap-1.5">
                <Store className="w-4 h-4 text-[#9F6F09]" />
                <span>Go Live in Mall</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Once approved, customers discover your storefront and contact you directly.
              </p>
            </div>
          </div>
        </div>

        {/* Direct Space Rental Support */}
        <div className="bg-[#0B1329] text-white rounded-2xl p-6 sm:p-8 max-w-5xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-white/10">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B]">
              Need Assistance With Your Space?
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Speak directly with the Mall Team (Nigeria &amp; Overseas)
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Head Office: Nigeria · Reach us anytime on phone, WhatsApp, or email.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                'Hello TUTORSEM DIGITAL MALL, I need assistance renting a digital space.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp {supportPhone}</span>
            </a>
            <a
              href={`tel:+${waNumber}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329] text-xs font-bold whitespace-nowrap transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Call {supportPhone}</span>
            </a>
            <a
              href={`mailto:${supportEmail}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/25 hover:bg-white/10 text-white text-xs font-semibold whitespace-nowrap transition-colors"
            >
              <Mail className="w-4 h-4 text-[#E0AD2B]" />
              <span>{supportEmail}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
