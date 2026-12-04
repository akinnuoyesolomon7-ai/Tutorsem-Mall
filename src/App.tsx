/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { SupabaseGuideModal } from './components/SupabaseGuideModal';
import { PaystackGuideModal } from './components/PaystackGuideModal';

import { HomeView } from './views/HomeView';
import { ExploreView } from './views/ExploreView';
import { DepartmentsView } from './views/DepartmentsView';
import { RentSpaceView } from './views/RentSpaceView';
import { AboutView } from './views/AboutView';
import { StorefrontView } from './views/StorefrontView';
import { TenantDashboardView } from './views/TenantDashboardView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { LegalView } from './views/LegalView';
import { CheckCircle2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentView, toastMessage } = useApp();

  const isDashboard = currentView === 'tenant-dashboard' || currentView === 'admin-dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-[#E0AD2B] selection:text-[#0B1329]">
      {!isDashboard && <Navbar />}

      <main className="flex-1">
        {currentView === 'home' && <HomeView />}
        {currentView === 'explore' && <ExploreView />}
        {currentView === 'departments' && <DepartmentsView />}
        {currentView === 'rent-space' && <RentSpaceView />}
        {currentView === 'about' && <AboutView />}
        {currentView === 'storefront' && <StorefrontView />}
        {currentView === 'tenant-dashboard' && <TenantDashboardView />}
        {currentView === 'admin-dashboard' && <AdminDashboardView />}
        {currentView === 'privacy' && <LegalView type="privacy" />}
        {currentView === 'terms' && <LegalView type="terms" />}
      </main>

      {!isDashboard && <Footer />}

      <AuthModal />
      <SupabaseGuideModal />
      <PaystackGuideModal />

      {/* Clean Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#0B1329] border border-[#E0AD2B]/60 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#E0AD2B] shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
