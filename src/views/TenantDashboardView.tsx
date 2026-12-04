import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';
import { SafeImage } from '../components/SafeImage';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  Building2,
  Store,
  Package,
  Settings,
  CreditCard,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Image as ImageIcon,
  Layers,
  Menu,
  X,
  Copy,
  Upload,
  Lock,
  ArrowLeft,
} from 'lucide-react';

type TenantTab =
  | 'overview'
  | 'storefront'
  | 'profile'
  | 'products'
  | 'gallery'
  | 'rental-plan'
  | 'subscription'
  | 'settings';

export const TenantDashboardView: React.FC = () => {
  const {
    currentUser,
    businesses,
    departments,
    rentalPlans,
    subscriptions,
    payments,
    activities,
    updateBusiness,
    addProduct,
    updateProduct,
    deleteProduct,
    addGalleryImage,
    removeGalleryImage,
    requestPlanUpgrade,
    openStorefront,
    logout,
    setCurrentView,
    setIsAuthModalOpen,
    setAuthModalDefaultTab,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TenantTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const business = useMemo(
    () => businesses.find((b) => b.id === currentUser?.businessId),
    [businesses, currentUser]
  );

  // Edit profile state synced with active business
  const [name, setName] = useState(business?.name || '');
  const [departmentId, setDepartmentId] = useState(business?.departmentId || '');
  const [description, setDescription] = useState(business?.description || '');
  const [phone, setPhone] = useState(business?.phone || '');
  const [whatsapp, setWhatsapp] = useState(business?.whatsapp || '');
  const [email, setEmail] = useState(business?.email || '');
  const [address, setAddress] = useState(business?.address || '');
  const [stateLoc, setStateLoc] = useState(business?.state || 'Lagos');
  const [website, setWebsite] = useState(business?.socials.website || '');
  const [instagram, setInstagram] = useState(business?.socials.instagram || '');
  const [twitter, setTwitter] = useState(business?.socials.twitter || '');
  const [coverBanner, setCoverBanner] = useState(business?.coverBanner || ASSETS.fashion);

  useEffect(() => {
    if (business) {
      setName(business.name);
      setDepartmentId(business.departmentId);
      setDescription(business.description);
      setPhone(business.phone);
      setWhatsapp(business.whatsapp);
      setEmail(business.email);
      setAddress(business.address);
      setStateLoc(business.state);
      setWebsite(business.socials.website || '');
      setInstagram(business.socials.instagram || '');
      setTwitter(business.socials.twitter || '');
      setCoverBanner(business.coverBanner);
    }
  }, [business]);

  // Add / Edit Product State
  const [newProdName, setNewProdName] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('General');
  const [newProdImage, setNewProdImage] = useState(ASSETS.fashion);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Account Password Reset State
  const [newPassword, setNewPassword] = useState('');

  // Authorization Guard
  if (!currentUser || currentUser.role !== 'tenant' || !business) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 max-w-md w-full text-center space-y-4 shadow-sm">
          <Lock className="w-10 h-10 text-[#9F6F09] mx-auto" />
          <h1 className="text-xl font-extrabold text-[#0B1329]">Tenant Dashboard Access Restricted</h1>
          <p className="text-sm text-slate-600">
            Please sign in with an authorized business owner account to manage your storefront.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setAuthModalDefaultTab('signin');
                setIsAuthModalOpen(true);
              }}
              className="flex-1 py-2.5 rounded-lg bg-[#0B1329] text-white text-sm font-semibold"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="flex-1 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold"
            >
              Back to Mall
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentPlan = rentalPlans.find((p) => p.id === business.rentalPlanId) || rentalPlans[0];
  const businessSubs = subscriptions.filter((s) => s.businessId === business.id);
  const businessPayments = payments.filter((p) => p.businessId === business.id);
  const businessActivities = activities.filter((a) => a.businessId === business.id);

  // Profile completion calculation
  const completionChecks = [
    Boolean(business.name),
    Boolean(business.description && business.description.length > 20),
    Boolean(business.phone),
    Boolean(business.whatsapp),
    Boolean(business.address),
    Boolean(business.coverBanner),
    business.products.length > 0,
    business.galleryImages.length > 0,
  ];
  const profileCompletionPct = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  // Handle file upload -> Supabase Storage if configured, otherwise Data URL preview
  const handleImageFileUpload = async (
    file: File,
    onResult: (url: string) => void
  ) => {
    if (!file) return;
    if (isSupabaseConfigured && supabase) {
      const path = `${business.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
      const { error } = await supabase.storage.from('store-assets').upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from('store-assets').getPublicUrl(path);
        onResult(data.publicUrl);
        showToast('Uploaded image to Supabase Storage');
        return;
      }
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onResult(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = departments.find((d) => d.id === departmentId);
    updateBusiness(business.id, {
      name: name.trim(),
      departmentId,
      departmentName: dept?.name || business.departmentName,
      description: description.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      address: address.trim(),
      state: stateLoc,
      coverBanner,
      socials: {
        ...business.socials,
        website: website.trim() || undefined,
        instagram: instagram.trim() || undefined,
        twitter: twitter.trim() || undefined,
      },
    });
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) return;
    if (editingProductId) {
      updateProduct(business.id, editingProductId, {
        name: newProdName.trim(),
        description: newProdDesc.trim() || `Provided by ${business.name}`,
        price: Number(newProdPrice),
        category: newProdCategory.trim() || 'General',
        image: newProdImage,
      });
      setEditingProductId(null);
    } else {
      addProduct(business.id, {
        name: newProdName.trim(),
        description: newProdDesc.trim() || `Provided by ${business.name}`,
        price: Number(newProdPrice),
        category: newProdCategory.trim() || 'General',
        image: newProdImage,
        isAvailable: true,
      });
    }
    setNewProdName('');
    setNewProdDesc('');
    setNewProdPrice('');
  };

  const sidebarItems: { id: TenantTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <Store className="w-4 h-4" /> },
    { id: 'storefront', label: 'My Storefront', icon: <Building2 className="w-4 h-4" /> },
    { id: 'profile', label: 'Edit Business Profile', icon: <Edit3 className="w-4 h-4" /> },
    { id: 'products', label: 'Products & Services', icon: <Package className="w-4 h-4" /> },
    { id: 'gallery', label: 'Image Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'rental-plan', label: 'Rental Plan', icon: <Layers className="w-4 h-4" /> },
    { id: 'subscription', label: 'Subscription', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'settings', label: 'Account Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleNavSelect = (tab: TenantTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#0B1329] text-white px-4 py-3 flex items-center justify-between border-b border-white/10 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#E0AD2B] text-[#0B1329] font-bold flex items-center justify-center text-xs">
            {business.logoInitials}
          </div>
          <span className="font-bold text-sm truncate max-w-[190px]">{business.name}</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg hover:bg-white/10"
          aria-label="Toggle dashboard menu"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'flex' : 'hidden'
        } lg:flex w-full lg:w-72 bg-[#0B1329] text-white border-r border-white/10 p-5 flex-col justify-between shrink-0`}
      >
        <div className="space-y-6">
          <div className="hidden lg:flex items-center gap-3 pb-5 border-b border-white/10">
            <div
              className="w-10 h-10 rounded-xl border border-white/20 flex items-center justify-center font-bold text-sm text-[#E0AD2B] shrink-0"
              style={{ backgroundColor: business.brandColor || '#131F42' }}
            >
              {business.logoInitials}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">{business.name}</div>
              <div className="text-xs text-slate-400">Tenant Workspace</div>
            </div>
          </div>

          <nav aria-label="Tenant navigation" className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#E0AD2B] text-[#0B1329] font-bold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => openStorefront(business.slug)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-[#E0AD2B] hover:bg-white/10 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>Storefront Preview</span>
            </button>
          </nav>
        </div>

        <div className="pt-5 mt-5 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Mall</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl">
        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#9F6F09]">
                  Tenant Overview
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] mt-1">
                  {business.name}
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-bold uppercase self-start bg-white border-slate-200 text-[#0B1329]">
                {business.status === 'approved' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#9F6F09]" />
                )}
                <span>Store Status: {business.status}</span>
              </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Rental Plan</div>
                <div className="text-lg font-extrabold text-[#0B1329] mt-1.5">
                  {business.rentalPlanName}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Subscription Expiry</div>
                <div className="text-lg font-extrabold text-[#0B1329] mt-1.5 tabular-nums">
                  {business.expiresAt}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Products & Services</div>
                <div className="text-2xl font-extrabold text-[#0B1329] mt-1 tabular-nums">
                  {business.products.length}
                  {currentPlan.maxProducts ? (
                    <span className="text-xs font-normal text-slate-500"> / {currentPlan.maxProducts} max</span>
                  ) : null}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Profile Completion</div>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-2xl font-extrabold text-[#9F6F09] tabular-nums">
                    {profileCompletionPct}%
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#E0AD2B] rounded-full"
                      style={{ width: `${profileCompletionPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-[#0B1329]">Recent Storefront Activity</h2>
              {businessActivities.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {businessActivities.map((act) => (
                    <li key={act.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
                      <div>
                        <span className="font-semibold text-[#0B1329]">{act.action}:</span>{' '}
                        <span className="text-slate-600">{act.detail}</span>
                      </div>
                      <span className="text-xs text-slate-400 tabular-nums">{act.timestamp}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">
                  No recent edits logged yet. Update your business profile or add products to get started.
                </p>
              )}
            </div>
          </div>
        )}

        {/* My Storefront */}
        {activeTab === 'storefront' && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">My Storefront</h1>
              <p className="text-sm text-slate-600 mt-1">
                Your dedicated address inside TUTORSEM DIGITAL MALL.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <SafeImage src={business.coverBanner} alt={business.name} className="w-full h-full object-cover" />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase">Storefront URL</div>
                  <div className="font-mono text-sm font-bold text-[#0B1329] mt-0.5">
                    /store/{business.slug}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${window.location.origin}/store/${business.slug}`);
                      showToast('Copied storefront URL');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openStorefront(business.slug)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#E0AD2B]" />
                    <span>Open Storefront</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Business Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Edit Business Profile</h1>
              <p className="text-sm text-slate-600 mt-1">
                Changes save immediately to your storefront record.
              </p>
            </div>

            <form
              onSubmit={handleProfileSave}
              className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Description</label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Business Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={stateLoc}
                    onChange={(e) => setStateLoc(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Website URL</label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Instagram URL</label>
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">X / Twitter URL</label>
                  <input
                    type="text"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    placeholder="https://x.com/..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Cover Banner Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4 text-[#9F6F09]" />
                    <span>Upload Cover Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageFileUpload(file, setCoverBanner);
                      }}
                    />
                  </label>
                  <span className="text-xs text-slate-500">
                    {isSupabaseConfigured ? 'Uploads to Supabase Storage' : 'Preview saved locally'}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="px-7 py-3 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white font-semibold text-sm transition-colors"
              >
                Save Profile Changes
              </button>
            </form>
          </div>
        )}

        {/* Products & Services */}
        {activeTab === 'products' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-extrabold text-[#0B1329]">Products & Services</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Manage items showcased on your digital storefront.
                </p>
              </div>
              {currentPlan.maxProducts && (
                <span className="text-xs font-semibold text-[#9F6F09] bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg tabular-nums self-start">
                  Basic Plan Limit: {business.products.length} / {currentPlan.maxProducts} items
                </span>
              )}
            </div>

            <form
              onSubmit={handleProductSubmit}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm"
            >
              <h2 className="text-base font-bold text-[#0B1329] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#9F6F09]" />
                <span>{editingProductId ? 'Edit Product / Service' : 'Add Product / Service'}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Item Name</label>
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="e.g. Tailored Ankara Suit"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price (NGN)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="35000"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    placeholder="Ready-to-Wear"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Short product or service details..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4 text-[#9F6F09]" />
                  <span>Upload Item Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageFileUpload(file, setNewProdImage);
                    }}
                  />
                </label>

                <div className="flex items-center gap-2">
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProductId(null);
                        setNewProdName('');
                        setNewProdDesc('');
                        setNewProdPrice('');
                      }}
                      className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-sm font-semibold transition-colors"
                  >
                    {editingProductId ? 'Update Item' : 'Add to Catalog'}
                  </button>
                </div>
              </div>
            </form>

            {business.products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {business.products.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                        <SafeImage src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#0B1329] truncate">{prod.name}</h3>
                        <p className="text-xs font-bold text-[#9F6F09] tabular-nums mt-0.5">
                          ₦{prod.price.toLocaleString()}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{prod.category}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProductId(prod.id);
                          setNewProdName(prod.name);
                          setNewProdDesc(prod.description);
                          setNewProdPrice(String(prod.price));
                          setNewProdCategory(prod.category);
                          setNewProdImage(prod.image);
                        }}
                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                        title="Edit item"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(business.id, prod.id)}
                        className="p-2 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600"
                        title="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                No products or services added yet. Use the form above to add your first listing.
              </div>
            )}
          </div>
        )}

        {/* Image Gallery */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-[#0B1329]">Business Image Gallery</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Upload photos of your showroom, workspace, or portfolio ({business.galleryImages.length} / {currentPlan.maxGalleryImages} images).
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-xs font-semibold cursor-pointer self-start">
                <Upload className="w-4 h-4 text-[#E0AD2B]" />
                <span>Upload Gallery Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleImageFileUpload(file, (url) => addGalleryImage(business.id, url));
                    }
                  }}
                />
              </label>
            </div>

            {business.galleryImages.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {business.galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm group relative"
                  >
                    <div className="aspect-[4/3]">
                      <SafeImage src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3 flex items-center justify-between text-xs text-slate-600">
                      <span>Photo #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(business.id, idx)}
                        className="text-rose-600 font-semibold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                No gallery images uploaded yet.
              </div>
            )}
          </div>
        )}

        {/* Rental Plan */}
        {activeTab === 'rental-plan' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Rental Plan</h1>
              <p className="text-sm text-slate-600 mt-1">
                Compare available spaces and switch plans.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rentalPlans.map((plan) => {
                const isCurrent = plan.id === business.rentalPlanId;
                return (
                  <div
                    key={plan.id}
                    className={`bg-white border rounded-2xl p-6 space-y-4 shadow-sm ${
                      isCurrent ? 'border-[#C89214] ring-1 ring-[#C89214]/40' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-[#0B1329]">{plan.name}</h2>
                      {isCurrent && (
                        <span className="text-xs font-bold text-[#9F6F09] bg-amber-50 px-2.5 py-1 rounded">
                          Current Plan
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">{plan.description}</p>
                    <div className="text-2xl font-extrabold text-[#0B1329] tabular-nums">
                      {plan.priceNGN
                        ? `₦${plan.priceNGN.toLocaleString()} / ${plan.durationDays || 30} days`
                        : 'Admin Configured Pricing'}
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => requestPlanUpgrade(business.id, plan.id)}
                        className="w-full py-2.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-xs font-semibold transition-colors"
                      >
                        Switch to {plan.name}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Subscription */}
        {activeTab === 'subscription' && (
          <div className="space-y-6 max-w-4xl">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Subscription & Billing</h1>
              <p className="text-sm text-slate-600 mt-1">
                Review active tenancy dates and payment records.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Plan</div>
                  <div className="text-sm font-bold text-[#0B1329] mt-1">{business.rentalPlanName}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Registered Date</div>
                  <div className="text-sm font-bold text-[#0B1329] mt-1 tabular-nums">{business.createdAt}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Expiry Date</div>
                  <div className="text-sm font-bold text-[#9F6F09] mt-1 tabular-nums">{business.expiresAt}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                Online Paystack subscription renewals require live server-side verification keys configured by Mall Administration.
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-slate-200 font-bold text-sm text-[#0B1329]">
                Subscription & Payment History
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <tr>
                      <th className="px-5 py-3">Reference</th>
                      <th className="px-5 py-3">Plan / Gateway</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {businessPayments.map((pay) => (
                      <tr key={pay.id}>
                        <td className="px-5 py-3 font-mono text-xs text-[#0B1329]">{pay.reference}</td>
                        <td className="px-5 py-3 text-slate-600">{pay.gateway}</td>
                        <td className="px-5 py-3 text-right font-bold tabular-nums">
                          ₦{pay.amountNGN.toLocaleString()}
                        </td>
                        <td className="px-5 py-3">
                          <span className="font-semibold capitalize text-slate-800">{pay.status}</span>
                        </td>
                        <td className="px-5 py-3 text-slate-500 tabular-nums">{pay.date}</td>
                      </tr>
                    ))}
                    {businessSubs.length === 0 && businessPayments.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                          No payment records found for this business.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Account Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Account Settings</h1>
              <p className="text-sm text-slate-600 mt-1">Manage tenant credentials and security.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name</label>
                <input
                  type="text"
                  disabled
                  value={currentUser.name}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Account Email</label>
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!isSupabaseConfigured || !supabase) {
                    showToast('Password updates require active Supabase authentication.');
                    return;
                  }
                  if (newPassword.length < 6) {
                    showToast('Password must be at least 6 characters.');
                    return;
                  }
                  const { error } = await supabase.auth.updateUser({ password: newPassword });
                  if (error) showToast(error.message);
                  else {
                    setNewPassword('');
                    showToast('Password updated successfully');
                  }
                }}
                className="px-6 py-2.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-sm font-semibold transition-colors"
              >
                Update Password
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
