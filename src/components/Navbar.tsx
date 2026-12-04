import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Building2, Shield, LogOut, Menu, X, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    currentUser,
    logout,
    setIsAuthModalOpen,
    setAuthModalDefaultTab,
    setAuthModalPreselectedPlan,
    setSelectedDepartmentFilter,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: 'home' | 'explore' | 'departments' | 'rent-space' | 'about'; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore Businesses' },
    { id: 'departments', label: 'Departments' },
    { id: 'rent-space', label: 'Rent a Space' },
    { id: 'about', label: 'About Us' },
  ];

  const handleNavClick = (id: 'home' | 'explore' | 'departments' | 'rent-space' | 'about') => {
    if (id === 'explore') {
      setSelectedDepartmentFilter(null);
    }
    setCurrentView(id);
    setMobileMenuOpen(false);
  };

  const openSignIn = () => {
    setAuthModalPreselectedPlan(null);
    setAuthModalDefaultTab('signin');
    setIsAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const openRegister = () => {
    setAuthModalPreselectedPlan(null);
    setAuthModalDefaultTab('register');
    setIsAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B1329] text-white border-b border-white/10 shadow-sm">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-8 h-18">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E0AD2B] rounded-lg py-1"
          >
            <span className="w-9 h-9 rounded-lg bg-[#E0AD2B] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-[#0B1329]" />
            </span>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
              TUTORSEM <span className="text-[#E0AD2B]">DIGITAL MALL</span>
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#E0AD2B] rounded ${
                    isActive
                      ? 'text-[#E0AD2B] font-semibold'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#E0AD2B] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: User Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {currentUser ? (
              <div className="flex items-center gap-2.5">
                {currentUser.role === 'tenant' && (
                  <button
                    type="button"
                    onClick={() => setCurrentView('tenant-dashboard')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329] text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Tenant Dashboard</span>
                  </button>
                )}
                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => setCurrentView('admin-dashboard')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329] text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Console</span>
                  </button>
                )}
                {currentUser.role === 'customer' && (
                  <button
                    type="button"
                    onClick={() => setCurrentView('explore')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 text-white text-sm font-medium whitespace-nowrap shrink-0"
                  >
                    <UserIcon className="w-4 h-4 text-[#E0AD2B]" />
                    <span className="max-w-[140px] truncate">{currentUser.name}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/20 text-slate-200 hover:bg-white/10 hover:text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={openSignIn}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-100 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 transition-colors"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={openRegister}
                  className="px-5 py-2 rounded-lg bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329] text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0B1329] border-t border-white/10 px-4 py-4 space-y-1.5">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-4 min-h-[44px] rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                  isActive
                    ? 'bg-white/10 text-[#E0AD2B] font-semibold'
                    : 'text-slate-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-white/10 space-y-2">
            {currentUser ? (
              <>
                {currentUser.role === 'tenant' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentView('tenant-dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full min-h-[44px] rounded-lg bg-[#E0AD2B] text-[#0B1329] text-sm font-bold flex items-center justify-center gap-2"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Tenant Dashboard</span>
                  </button>
                )}
                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentView('admin-dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full min-h-[44px] rounded-lg bg-[#E0AD2B] text-[#0B1329] text-sm font-bold flex items-center justify-center gap-2"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Console</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full min-h-[44px] rounded-lg border border-white/20 text-slate-200 text-sm font-medium flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={openSignIn}
                  className="min-h-[44px] rounded-lg border border-white/20 text-white text-sm font-semibold"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={openRegister}
                  className="min-h-[44px] rounded-lg bg-[#E0AD2B] text-[#0B1329] text-sm font-bold"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
