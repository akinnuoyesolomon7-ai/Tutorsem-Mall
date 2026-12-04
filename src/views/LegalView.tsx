import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft } from 'lucide-react';

interface LegalViewProps {
  type: 'privacy' | 'terms';
}

export const LegalView: React.FC<LegalViewProps> = ({ type }) => {
  const { setCurrentView, settings } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0B1329]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329]">
            {type === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
          </h1>

          {type === 'privacy' ? (
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                {settings.siteName} respects the privacy of visitors, registered customers, and business tenants using our commercial directory.
              </p>
              <h2 className="text-base font-bold text-[#0B1329]">1. Information Collected</h2>
              <p>
                When registering a business storefront, we collect owner name, business name, contact email, phone number, business location, and product catalog details solely to display approved storefronts and administer tenancy accounts.
              </p>
              <h2 className="text-base font-bold text-[#0B1329]">2. Access & Security</h2>
              <p>
                Database records are protected by role-based access controls and Supabase Row Level Security (RLS) policies when connected. Tenants may only edit their own business profiles.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                By accessing or renting a digital space on {settings.siteName}, you agree to abide by these commercial marketplace terms.
              </p>
              <h2 className="text-base font-bold text-[#0B1329]">1. Tenant Eligibility & Approval</h2>
              <p>
                All business listings are subject to review by Mall Administrators. Businesses must provide accurate Nigerian business contact information and lawful goods or services.
              </p>
              <h2 className="text-base font-bold text-[#0B1329]">2. Direct Customer Engagement</h2>
              <p>
                {settings.siteName} serves as a digital commercial complex connecting customers directly with store owners. Transactions and deliveries are arranged directly between buyer and tenant.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
