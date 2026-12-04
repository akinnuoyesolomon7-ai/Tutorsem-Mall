import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Building2,
  UserCheck,
  Shield,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const SERVICE_LOCATIONS = [
  'Lagos',
  'Abuja (FCT)',
  'Rivers',
  'Oyo',
  'Kano',
  'Enugu',
  'Ogun',
  'Kaduna',
  'Edo',
  'Delta',
  'Anambra',
  'Cross River',
  'Overseas / International',
];

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalDefaultTab,
    authModalPreselectedPlan,
    isSupabaseConnected,
    currentUser,
    loginWithSupabase,
    registerCustomerWithSupabase,
    registerBusinessWithSupabase,
    enterDemoMode,
    createDemoBusinessPreview,
    departments,
    rentalPlans,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'signin' | 'register'>(authModalDefaultTab);
  const [authView, setAuthView] = useState<'main' | 'forgot'>('main');
  const [registerType, setRegisterType] = useState<'business' | 'customer'>('business');

  // Sign In fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password fields
  const [resetEmail, setResetEmail] = useState('');

  // Shared & Business Registration fields
  const [regFullName, setRegFullName] = useState('');
  const [regBusinessName, setRegBusinessName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDeptId, setRegDeptId] = useState(departments[0]?.id || '');
  const [regState, setRegState] = useState('Lagos');
  const [regAddress, setRegAddress] = useState('');
  const [regDescription, setRegDescription] = useState('');
  const [regPlanId, setRegPlanId] = useState(authModalPreselectedPlan || rentalPlans[0]?.id || '');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSignedInLiveUser = Boolean(isSupabaseConnected && currentUser && !currentUser.isDemo);

  useEffect(() => {
    setActiveTab(authModalDefaultTab);
    setAuthView('main');
    setErrorMsg(null);
    setInfoMsg(null);
  }, [authModalDefaultTab, isAuthModalOpen]);

  useEffect(() => {
    if (isSignedInLiveUser && currentUser) {
      setRegFullName((prev) => prev || currentUser.name || '');
      setRegEmail((prev) => prev || currentUser.email || '');
      setRegPhone((prev) => prev || currentUser.phone || '');
      setRegisterType('business');
    }
  }, [isSignedInLiveUser, currentUser, isAuthModalOpen]);

  useEffect(() => {
    if (departments.length > 0 && !departments.some((d) => d.id === regDeptId)) {
      setRegDeptId(departments[0].id);
    }
  }, [departments, regDeptId]);

  useEffect(() => {
    if (rentalPlans.length > 0 && !rentalPlans.some((p) => p.id === regPlanId)) {
      setRegPlanId(authModalPreselectedPlan || rentalPlans[0].id);
    }
  }, [rentalPlans, regPlanId, authModalPreselectedPlan]);

  useEffect(() => {
    if (authModalPreselectedPlan) {
      setRegPlanId(authModalPreselectedPlan);
      setRegisterType('business');
    }
  }, [authModalPreselectedPlan]);

  if (!isAuthModalOpen) return null;

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const res = await loginWithSupabase(email.trim(), password);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!validateEmail(resetEmail)) {
      setErrorMsg('Enter a valid email address to receive reset instructions.');
      return;
    }

    if (!isSupabaseConnected || !supabase) {
      setErrorMsg('Supabase is not configured. Password reset emails require an active Supabase project.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim());
    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
    } else {
      setInfoMsg('Password reset link sent to your email address.');
      showToast('Password reset email dispatched');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!regFullName.trim()) {
      setErrorMsg('Full name is required.');
      return;
    }
    if (!validateEmail(regEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (regPhone.trim().length < 7) {
      setErrorMsg('Please provide a valid phone or WhatsApp number.');
      return;
    }
    if (!(isSignedInLiveUser && registerType === 'business') && regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (registerType === 'business') {
      if (!regBusinessName.trim()) {
        setErrorMsg('Business name is required.');
        return;
      }
      if (!regDescription.trim()) {
        setErrorMsg('Please provide a short business description.');
        return;
      }
      if (!isSupabaseConnected) {
        setErrorMsg(
          'Supabase authentication is not configured yet. To test the tenant dashboard locally without a backend, click "Create Local Preview Storefront" below.'
        );
        return;
      }
      setSubmitting(true);
      const res = await registerBusinessWithSupabase({
        fullName: regFullName.trim(),
        businessName: regBusinessName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        departmentId: regDeptId,
        description: regDescription.trim(),
        state: regState,
        address:
          regAddress.trim() ||
          (regState.includes('Overseas') ? 'International' : `${regState}, Nigeria`),
        rentalPlanId: regPlanId,
        password: isSignedInLiveUser ? undefined : regPassword,
      });
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.message);
      } else if (res.pendingVerification) {
        setInfoMsg(res.message);
      }
    } else {
      if (!isSupabaseConnected) {
        setErrorMsg(
          'Supabase authentication is not configured yet. Use "Enter Demo Customer View" below to browse in preview mode.'
        );
        return;
      }
      setSubmitting(true);
      const res = await registerCustomerWithSupabase({
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        password: regPassword,
      });
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.message);
      } else if (res.pendingVerification) {
        setInfoMsg(res.message);
      }
    }
  };

  const handleLocalPreviewCreate = () => {
    setErrorMsg(null);
    if (!regFullName.trim() || !regBusinessName.trim() || !validateEmail(regEmail)) {
      setErrorMsg('Please fill in your Full Name, Business Name, and a valid Email to preview your storefront.');
      return;
    }
    createDemoBusinessPreview({
      fullName: regFullName.trim(),
      businessName: regBusinessName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim() || '+234 800 000 0000',
      departmentId: regDeptId,
      description: regDescription.trim() || 'Preview business listing on Tutorsem Digital Mall.',
      state: regState,
      address: regAddress.trim() || `${regState} Commercial District`,
      rentalPlanId: regPlanId,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account Access Portal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070D1D]/75 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#0B1329] text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#E0AD2B] flex items-center justify-center text-[#0B1329]">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">TUTORSEM DIGITAL MALL</h2>
              <p className="text-xs text-slate-300">
                {isSupabaseConnected ? 'Connected to Supabase Auth' : 'Preview Mode (Supabase unconfigured)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        {authView === 'main' && (
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
            <button
              type="button"
              onClick={() => {
                setActiveTab('signin');
                setErrorMsg(null);
              }}
              className={`py-3.5 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'signin'
                  ? 'border-[#C89214] text-[#0B1329] bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setErrorMsg(null);
              }}
              className={`py-3.5 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'register'
                  ? 'border-[#C89214] text-[#0B1329] bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {authView === 'forgot' ? (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setAuthView('main');
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1329]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>

              <div>
                <h3 className="text-lg font-bold text-[#0B1329]">Reset Your Password</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the email address associated with your account to receive a Supabase password reset link.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white font-semibold text-sm transition-colors disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Reset Instructions'}
              </button>
            </form>
          ) : activeTab === 'signin' ? (
            <div className="space-y-6">
              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthView('forgot');
                        setErrorMsg(null);
                      }}
                      className="text-xs font-semibold text-[#9F6F09] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4 text-[#E0AD2B]" />
                </button>
              </form>

              {!isSupabaseConnected && (
                <div className="pt-5 border-t border-slate-200 space-y-3">
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-[#0B1329]">Demo Workspace Preview:</span>{' '}
                    Supabase credentials are not set in this environment. Explore dashboards directly with sample data:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => enterDemoMode('customer')}
                      className="px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-slate-600" />
                      <span>Demo Customer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => enterDemoMode('tenant')}
                      className="px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Building2 className="w-3.5 h-3.5 text-[#9F6F09]" />
                      <span>Demo Tenant</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => enterDemoMode('admin')}
                      className="px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Shield className="w-3.5 h-3.5 text-[#0B1329]" />
                      <span>Demo Admin</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Account Type Switch */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRegisterType('business')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    registerType === 'business'
                      ? 'bg-white text-[#0B1329] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Business Owner (Tenant)
                </button>
                <button
                  type="button"
                  onClick={() => setRegisterType('customer')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    registerType === 'customer'
                      ? 'bg-white text-[#0B1329] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Customer Account
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="Oluwaseun Adeleke"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                {registerType === 'business' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
                    <input
                      type="text"
                      required
                      value={regBusinessName}
                      onChange={(e) => setRegBusinessName(e.target.value)}
                      placeholder="Lagos Royale Attire"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="contact@business.ng"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+234 803 000 0000"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
              </div>

              {registerType === 'business' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                      <select
                        value={regDeptId}
                        onChange={(e) => setRegDeptId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">State / Location</label>
                      <select
                        value={regState}
                        onChange={(e) => setRegState(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                      >
                        {SERVICE_LOCATIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {regState.includes('Overseas') ? 'Country & Business Address' : 'Business Address'}
                      </label>
                      <input
                        type="text"
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                        placeholder={
                          regState.includes('Overseas')
                            ? 'City, Country (e.g. London, UK)'
                            : 'Street / Plaza / District'
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Rental Option</label>
                      <select
                        value={regPlanId}
                        onChange={(e) => setRegPlanId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                      >
                        {rentalPlans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                            {p.priceNGN ? ` (₦${p.priceNGN.toLocaleString()}/${p.durationDays || 30}d)` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Description</label>
                    <textarea
                      rows={2}
                      required
                      value={regDescription}
                      onChange={(e) => setRegDescription(e.target.value)}
                      placeholder="Describe your products, services, and brand offering..."
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329] resize-none"
                    />
                  </div>
                </>
              )}

              {!(isSignedInLiveUser && registerType === 'business') ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-[#0B1329]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  Signed in as <span className="font-semibold">{currentUser?.email}</span>. Your business space application will be linked directly to your account.
                </div>
              )}

              <div className="pt-1 space-y-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? 'Submitting...'
                      : registerType === 'business'
                      ? isSignedInLiveUser
                        ? 'Submit Business Space Application'
                        : 'Register & Rent Digital Space'
                      : 'Create Customer Account'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#E0AD2B]" />
                </button>

                {!isSupabaseConnected && registerType === 'business' && (
                  <button
                    type="button"
                    onClick={handleLocalPreviewCreate}
                    className="w-full py-2.5 rounded-lg bg-[#E0AD2B] hover:bg-[#F3C95B] text-[#0B1329] font-bold text-xs transition-colors"
                  >
                    Create Local Preview Storefront (Demo Mode)
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
