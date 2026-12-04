import React from 'react';
import { useApp } from '../context/AppContext';
import { Building2, Mail, Phone, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  const {
    setCurrentView,
    setIsAuthModalOpen,
    setAuthModalDefaultTab,
    settings,
  } = useApp();

  return (
    <footer className="bg-[#070D1D] text-slate-300 border-t border-white/10">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#E0AD2B] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#0B1329]" />
              </span>
              <span className="text-base font-extrabold tracking-tight text-white">
                TUTORSEM <span className="text-[#E0AD2B]">DIGITAL MALL</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Headquartered in Nigeria and serving businesses across Nigeria and overseas, giving brands dedicated digital storefronts to connect directly with customers.
            </p>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B] mb-4">
              Explore Mall
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('home')}
                  className="hover:text-white transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('explore')}
                  className="hover:text-white transition-colors"
                >
                  Explore Businesses
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('departments')}
                  className="hover:text-white transition-colors"
                >
                  Departments
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('about')}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </button>
              </li>
            </ul>
          </div>

          {/* Business Owner Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B] mb-4">
              For Business Owners
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('rent-space')}
                  className="hover:text-white transition-colors"
                >
                  Rent a Space
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalDefaultTab('register');
                    setIsAuthModalOpen(true);
                  }}
                  className="hover:text-white transition-colors"
                >
                  Register a Business
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalDefaultTab('signin');
                    setIsAuthModalOpen(true);
                  }}
                  className="hover:text-white transition-colors"
                >
                  Tenant Sign In
                </button>
              </li>
            </ul>
          </div>

          {/* Support & Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B] mb-4">
              Support &amp; Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E0AD2B] shrink-0 mt-0.5" />
                <span>
                  {settings.supportAddress ||
                    'Head Office: Nigeria · Serving Businesses in Nigeria & Overseas'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E0AD2B] shrink-0" />
                <a
                  href={`mailto:${settings.supportEmail || 'tutorsemno1@gmail.com'}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.supportEmail || 'tutorsemno1@gmail.com'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E0AD2B] shrink-0" />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <a
                    href={`tel:+${(settings.supportPhone || '+2349115275892').replace(/[^0-9]/g, '')}`}
                    className="hover:text-white transition-colors tabular-nums"
                  >
                    {settings.supportPhone || '+234 911 527 5892'}
                  </a>
                  <a
                    href={`https://wa.me/${(settings.supportPhone || '2349115275892').replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    WhatsApp
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Policies */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setCurrentView('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('terms')}
              className="hover:text-white transition-colors"
            >
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
