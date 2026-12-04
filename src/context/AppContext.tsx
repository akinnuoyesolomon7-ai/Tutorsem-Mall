import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  Business,
  Department,
  RentalPlan,
  Subscription,
  PaymentRecord,
  AdminSettings,
  ProductItem,
  TenantActivity,
  AppView,
} from '../types';
import {
  INITIAL_BUSINESSES,
  INITIAL_DEPARTMENTS,
  INITIAL_RENTAL_PLANS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_PAYMENTS,
  INITIAL_SETTINGS,
  INITIAL_USERS,
  INITIAL_ACTIVITIES,
  ASSETS,
} from '../data/mockData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AppContextType {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  activeStoreSlug: string | null;
  openStorefront: (slug: string) => void;

  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  selectedDepartmentFilter: string | null;
  setSelectedDepartmentFilter: (deptId: string | null) => void;

  isSupabaseConnected: boolean;
  currentUser: User | null;
  users: User[];
  loginWithSupabase: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  registerCustomerWithSupabase: (data: { fullName: string; email: string; phone: string; password: string }) => Promise<{ ok: boolean; message: string; pendingVerification?: boolean }>;
  registerBusinessWithSupabase: (data: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    departmentId: string;
    description: string;
    state: string;
    address: string;
    rentalPlanId: string;
    password?: string;
  }) => Promise<{ ok: boolean; message: string; pendingVerification?: boolean }>;
  enterDemoMode: (role: 'customer' | 'tenant' | 'admin', businessId?: string) => void;
  createDemoBusinessPreview: (data: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    departmentId: string;
    description: string;
    state: string;
    address: string;
    rentalPlanId: string;
  }) => void;
  logout: () => void;

  businesses: Business[];
  departments: Department[];
  rentalPlans: RentalPlan[];
  subscriptions: Subscription[];
  payments: PaymentRecord[];
  activities: TenantActivity[];
  settings: AdminSettings;

  // Business / Tenant actions
  updateBusiness: (businessId: string, updatedData: Partial<Business>) => void;
  addProduct: (businessId: string, product: Omit<ProductItem, 'id' | 'businessId'>) => void;
  updateProduct: (businessId: string, productId: string, updated: Partial<ProductItem>) => void;
  deleteProduct: (businessId: string, productId: string) => void;
  addGalleryImage: (businessId: string, imageUrl: string) => void;
  removeGalleryImage: (businessId: string, index: number) => void;
  requestPlanUpgrade: (businessId: string, planId: string) => void;

  // Admin actions
  approveBusiness: (businessId: string) => void;
  rejectBusiness: (businessId: string) => void;
  suspendBusiness: (businessId: string) => void;
  deleteBusiness: (businessId: string) => void;
  toggleFeaturedBusiness: (businessId: string) => void;
  addDepartment: (dept: Omit<Department, 'id' | 'slug'>) => void;
  updateDepartment: (id: string, data: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  updateRentalPlan: (planId: string, updates: Partial<RentalPlan>) => void;
  createRentalPlan: (plan: Omit<RentalPlan, 'id'>) => void;
  updateSubscriptionStatus: (subId: string, status: Subscription['status'], extendDays?: number) => void;
  toggleUserStatus: (userId: string) => void;
  updateSettings: (newSettings: Partial<AdminSettings>) => void;

  // Modals & UI feedback
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalDefaultTab: 'signin' | 'register';
  setAuthModalDefaultTab: (tab: 'signin' | 'register') => void;
  authModalPreselectedPlan: string | null;
  setAuthModalPreselectedPlan: (planId: string | null) => void;

  isSupabaseModalOpen: boolean;
  setIsSupabaseModalOpen: (open: boolean) => void;
  isPaystackModalOpen: boolean;
  setIsPaystackModalOpen: (open: boolean) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getCoverForDepartmentSlug = (slug?: string) => {
  switch (slug) {
    case 'fashion-clothing':
      return ASSETS.fashion;
    case 'technology-electronics':
      return ASSETS.tech;
    case 'food-restaurants':
      return ASSETS.food;
    case 'education-learning':
      return ASSETS.education;
    case 'real-estate':
      return ASSETS.realEstate;
    case 'beauty-personal-care':
      return ASSETS.beauty;
    case 'professional-services':
      return ASSETS.legal;
    default:
      return ASSETS.entertainment;
  }
};

const makeInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'TD';

const getPendingBusinessKey = (email: string) =>
  `tutorsem_pending_business_${email.toLowerCase().trim()}`;

const mapDbBusinessToModel = (
  row: Record<string, any>,
  deptList: Department[],
  planList: RentalPlan[]
): Business => {
  const dept = deptList.find((d) => d.id === row.department_id);
  const plan = planList.find((p) => p.id === row.rental_plan_id);
  const defaultCover = getCoverForDepartmentSlug(dept?.slug);
  const rawProducts = Array.isArray(row.products) ? row.products : [];
  const products: ProductItem[] = rawProducts.map((p: Record<string, any>) => ({
    id: String(p.id),
    businessId: String(p.business_id || row.id),
    name: String(p.name || ''),
    description: String(p.description || ''),
    price: Number(p.price || 0),
    category: String(p.category || 'General'),
    image: String(p.image_url || defaultCover),
    isAvailable: p.is_available !== false,
  }));

  const galleryImages = Array.isArray(row.gallery_urls) && row.gallery_urls.length > 0
    ? (row.gallery_urls as string[])
    : [row.cover_banner_url || defaultCover];

  return {
    id: String(row.id),
    ownerId: String(row.owner_id),
    name: String(row.name || ''),
    slug: String(row.slug || ''),
    departmentId: String(row.department_id || deptList[0]?.id || 'dept-1'),
    departmentName: dept?.name || 'General',
    description: String(row.description || ''),
    logo: String(row.logo_url || ''),
    logoInitials: String(row.logo_initials || makeInitials(String(row.name || 'TD'))),
    brandColor: String(row.brand_color || '#0B1329'),
    coverBanner: String(row.cover_banner_url || defaultCover),
    galleryImages,
    email: String(row.email || ''),
    phone: String(row.phone || ''),
    whatsapp: String(row.whatsapp || row.phone || ''),
    address: String(row.address || ''),
    state: String(row.state || 'Lagos'),
    socials: (row.socials && typeof row.socials === 'object' ? row.socials : {}) as Business['socials'],
    rentalPlanId: String(row.rental_plan_id || planList[0]?.id || 'plan-basic'),
    rentalPlanName: plan?.name || 'Basic Business Listing',
    status: (row.status as Business['status']) || 'pending',
    isVerified: Boolean(row.is_verified),
    isFeatured: Boolean(row.is_featured),
    products,
    createdAt: row.created_at ? String(row.created_at).split('T')[0] : new Date().toISOString().split('T')[0],
    updatedAt: row.updated_at ? String(row.updated_at).split('T')[0] : new Date().toISOString().split('T')[0],
    expiresAt: row.expires_at
      ? String(row.expires_at).split('T')[0]
      : new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    isDemoData: false,
  };
};

const parseRouteFromPath = (): { view: AppView; slug: string | null } => {
  if (typeof window === 'undefined') return { view: 'home', slug: null };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path.startsWith('/store/')) {
    const slug = path.replace('/store/', '').trim();
    if (slug) return { view: 'storefront', slug };
  }
  switch (path) {
    case '/explore':
      return { view: 'explore', slug: null };
    case '/departments':
      return { view: 'departments', slug: null };
    case '/rent-space':
      return { view: 'rent-space', slug: null };
    case '/about':
      return { view: 'about', slug: null };
    case '/tenant-dashboard':
      return { view: 'tenant-dashboard', slug: null };
    case '/admin-dashboard':
      return { view: 'admin-dashboard', slug: null };
    case '/privacy':
      return { view: 'privacy', slug: null };
    case '/terms':
      return { view: 'terms', slug: null };
    default:
      return { view: 'home', slug: null };
  }
};

const getPathForView = (view: AppView, slug?: string | null): string => {
  if (view === 'storefront' && slug) return `/store/${slug}`;
  if (view === 'home') return '/';
  return `/${view}`;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = parseRouteFromPath();
  const [currentView, setCurrentViewState] = useState<AppView>(initialRoute.view);
  const [activeStoreSlug, setActiveStoreSlug] = useState<string | null>(initialRoute.slug);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [selectedDepartmentFilter, setSelectedDepartmentFilter] = useState<string | null>(null);

  const [businesses, setBusinesses] = useState<Business[]>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_businesses_v2');
      return saved ? JSON.parse(saved) : INITIAL_BUSINESSES;
    } catch {
      return INITIAL_BUSINESSES;
    }
  });

  const [departments, setDepartments] = useState<Department[]>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_departments_v2');
      return saved ? JSON.parse(saved) : INITIAL_DEPARTMENTS;
    } catch {
      return INITIAL_DEPARTMENTS;
    }
  });

  const [rentalPlans, setRentalPlans] = useState<RentalPlan[]>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_plans_v2');
      return saved ? JSON.parse(saved) : INITIAL_RENTAL_PLANS;
    } catch {
      return INITIAL_RENTAL_PLANS;
    }
  });

  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_subs_v2');
      return saved ? JSON.parse(saved) : INITIAL_SUBSCRIPTIONS;
    } catch {
      return INITIAL_SUBSCRIPTIONS;
    }
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_payments_v2');
      return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
    } catch {
      return INITIAL_PAYMENTS;
    }
  });

  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_users_v2');
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  const [activities, setActivities] = useState<TenantActivity[]>(INITIAL_ACTIVITIES);

  const [settings, setSettings] = useState<AdminSettings>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_settings_v2');
      if (!saved) return INITIAL_SETTINGS;
      const parsed = JSON.parse(saved) as Partial<AdminSettings>;
      return {
        ...INITIAL_SETTINGS,
        ...parsed,
        supportEmail: parsed.supportEmail?.trim() || INITIAL_SETTINGS.supportEmail,
        supportPhone: parsed.supportPhone?.trim() || INITIAL_SETTINGS.supportPhone,
        supportAddress:
          !parsed.supportAddress?.trim() ||
          parsed.supportAddress === 'Lagos & Abuja Commercial Directory, Nigeria'
            ? INITIAL_SETTINGS.supportAddress
            : parsed.supportAddress,
      };
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('tutorsem_current_user_v2');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalDefaultTab, setAuthModalDefaultTab] = useState<'signin' | 'register'>('signin');
  const [authModalPreselectedPlan, setAuthModalPreselectedPlan] = useState<string | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isPaystackModalOpen, setIsPaystackModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('tutorsem_businesses_v2', JSON.stringify(businesses));
  }, [businesses]);

  useEffect(() => {
    localStorage.setItem('tutorsem_departments_v2', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('tutorsem_plans_v2', JSON.stringify(rentalPlans));
  }, [rentalPlans]);

  useEffect(() => {
    localStorage.setItem('tutorsem_subs_v2', JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem('tutorsem_payments_v2', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('tutorsem_users_v2', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('tutorsem_settings_v2', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('tutorsem_current_user_v2', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('tutorsem_current_user_v2');
    }
  }, [currentUser]);

  // Hydrate catalog, settings, and active session from Supabase when connected
  const syncFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      const [deptRes, planRes, settingsRes, bizRes] = await Promise.all([
        supabase.from('departments').select('*').order('created_at', { ascending: true }),
        supabase.from('rental_plans').select('*'),
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('businesses').select('*, products(*)').order('created_at', { ascending: false }),
      ]);

      let activeDepts = INITIAL_DEPARTMENTS;
      if (!deptRes.error && Array.isArray(deptRes.data) && deptRes.data.length > 0) {
        activeDepts = deptRes.data.map((d: Record<string, any>) => ({
          id: String(d.id),
          name: String(d.name),
          slug: String(d.slug),
          description: String(d.description || ''),
          iconName: String(d.icon_name || 'Store'),
        }));
        setDepartments(activeDepts);
      }

      let activePlans = INITIAL_RENTAL_PLANS;
      if (!planRes.error && Array.isArray(planRes.data) && planRes.data.length > 0) {
        activePlans = planRes.data.map((p: Record<string, any>) => ({
          id: String(p.id),
          name: String(p.name || 'Basic Business Listing') as RentalPlan['name'],
          audienceLabel: String(p.audience_label || ''),
          priceNGN: p.price_ngn !== null && p.price_ngn !== undefined ? Number(p.price_ngn) : null,
          durationDays: p.duration_days !== null && p.duration_days !== undefined ? Number(p.duration_days) : 30,
          description: String(p.description || ''),
          features: Array.isArray(p.features) ? (p.features as string[]) : [],
          maxProducts: p.max_products !== null && p.max_products !== undefined ? Number(p.max_products) : null,
          maxGalleryImages: Number(p.max_gallery_images || 5),
        }));
        setRentalPlans(activePlans);
      }

      if (!settingsRes.error && settingsRes.data) {
        const s = settingsRes.data as Record<string, any>;
        setSettings((prev) => ({
          ...prev,
          siteName: s.site_name || prev.siteName,
          supportEmail: s.support_email?.trim() || INITIAL_SETTINGS.supportEmail,
          supportPhone: s.support_phone?.trim() || INITIAL_SETTINGS.supportPhone,
          supportAddress:
            !s.support_address?.trim() ||
            s.support_address === 'Lagos & Abuja Commercial Directory, Nigeria'
              ? INITIAL_SETTINGS.supportAddress
              : s.support_address,
          paystackPublicKey: s.paystack_public_key || prev.paystackPublicKey,
          maintenanceMode: Boolean(s.maintenance_mode),
          autoApproveBasic: Boolean(s.auto_approve_basic),
        }));
      }

      if (!bizRes.error && Array.isArray(bizRes.data)) {
        const liveBusinesses = bizRes.data.map((row) =>
          mapDbBusinessToModel(row as Record<string, any>, activeDepts, activePlans)
        );
        if (liveBusinesses.length > 0) {
          const hasApprovedLive = liveBusinesses.some((b) => b.status === 'approved');
          if (hasApprovedLive) {
            setBusinesses(liveBusinesses);
          } else {
            // Keep sample showcase listings visible alongside newly submitted pending Supabase businesses
            const liveIds = new Set(liveBusinesses.map((b) => b.id));
            setBusinesses([...liveBusinesses, ...INITIAL_BUSINESSES.filter((b) => !liveIds.has(b.id))]);
          }
        }
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const authUser = sessionData.session?.user;
      if (authUser) {
        const [{ data: profile }, { data: ownedBiz }] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
          supabase.from('businesses').select('*, products(*)').eq('owner_id', authUser.id).limit(1).maybeSingle(),
        ]);

        const baseRole = (profile?.role as User['role']) || (authUser.user_metadata?.role as User['role']) || 'customer';
        const effectiveRole: User['role'] = baseRole === 'admin' ? 'admin' : ownedBiz ? 'tenant' : baseRole;

        if (ownedBiz) {
          const mappedOwned = mapDbBusinessToModel(ownedBiz as Record<string, any>, activeDepts, activePlans);
          setBusinesses((prev) => [mappedOwned, ...prev.filter((b) => b.id !== mappedOwned.id)]);
        }

        setCurrentUser({
          id: authUser.id,
          name: profile?.full_name || authUser.user_metadata?.full_name || authUser.email || 'User',
          email: authUser.email || profile?.email || '',
          phone: profile?.phone || authUser.user_metadata?.phone,
          role: effectiveRole,
          businessId: ownedBiz?.id,
          status: (profile?.status as User['status']) || 'active',
          createdAt: authUser.created_at ? authUser.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
          isDemo: false,
        });
      }
    } catch {
      // Keep local fallback state if Supabase tables are not initialized yet
    }
  }, []);

  useEffect(() => {
    syncFromSupabase();
  }, [syncFromSupabase]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPath();
      setCurrentViewState(parsed.view);
      setActiveStoreSlug(parsed.slug);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const setCurrentView = useCallback((view: AppView) => {
    setCurrentViewState(view);
    const nextPath = getPathForView(view, view === 'storefront' ? activeStoreSlug : null);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeStoreSlug]);

  const openStorefront = useCallback((slug: string) => {
    setActiveStoreSlug(slug);
    setCurrentViewState('storefront');
    const nextPath = `/store/${slug}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const appendActivity = useCallback((businessId: string, action: string, detail: string) => {
    const newAct: TenantActivity = {
      id: 'act-' + Date.now(),
      businessId,
      action,
      detail,
      timestamp: new Date().toISOString().split('T')[0] + ' · Just now',
    };
    setActivities((prev) => [newAct, ...prev].slice(0, 30));
  }, []);

  // Helper: insert a business record for an authenticated Supabase user
  const insertBusinessRecordForUser = async (
    authUserId: string,
    data: {
      fullName: string;
      businessName: string;
      email: string;
      phone: string;
      departmentId: string;
      description: string;
      state: string;
      address: string;
      rentalPlanId: string;
    }
  ): Promise<{ ok: boolean; message: string; business?: Business }> => {
    if (!supabase) return { ok: false, message: 'Supabase client unavailable.' };

    // 1. Ensure profile row exists before inserting into businesses (FK owner_id -> profiles.id)
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, role')
      .eq('id', authUserId)
      .maybeSingle();

    if (!existingProfile) {
      const { error: profileErr } = await supabase.from('profiles').insert({
        id: authUserId,
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        role: 'tenant',
      });
      if (profileErr) {
        return {
          ok: false,
          message: `Profile setup failed: ${profileErr.message}. Please ensure the Supabase SQL schema has been executed.`,
        };
      }
    }

    // 2. Resolve valid department_id and rental_plan_id against live Supabase tables
    let resolvedDeptId: string | null = data.departmentId;
    let resolvedPlanId: string | null = data.rentalPlanId;
    let liveDepts = departments;
    let livePlans = rentalPlans;

    const [{ data: dbDepts }, { data: dbPlans }] = await Promise.all([
      supabase.from('departments').select('*'),
      supabase.from('rental_plans').select('*'),
    ]);

    if (Array.isArray(dbDepts) && dbDepts.length > 0) {
      liveDepts = dbDepts.map((d: Record<string, any>) => ({
        id: String(d.id),
        name: String(d.name),
        slug: String(d.slug),
        description: String(d.description || ''),
        iconName: String(d.icon_name || 'Store'),
      }));
      const selectedDeptObj = departments.find((d) => d.id === data.departmentId);
      const matchedDept =
        liveDepts.find((d) => d.id === data.departmentId) ||
        liveDepts.find((d) => selectedDeptObj && d.slug === selectedDeptObj.slug) ||
        liveDepts[0];
      resolvedDeptId = matchedDept?.id || null;
    } else {
      resolvedDeptId = null;
    }

    if (Array.isArray(dbPlans) && dbPlans.length > 0) {
      livePlans = dbPlans.map((p: Record<string, any>) => ({
        id: String(p.id),
        name: String(p.name || 'Basic Business Listing') as RentalPlan['name'],
        audienceLabel: String(p.audience_label || ''),
        priceNGN: p.price_ngn !== null && p.price_ngn !== undefined ? Number(p.price_ngn) : null,
        durationDays: p.duration_days !== null && p.duration_days !== undefined ? Number(p.duration_days) : 30,
        description: String(p.description || ''),
        features: Array.isArray(p.features) ? (p.features as string[]) : [],
        maxProducts: p.max_products !== null && p.max_products !== undefined ? Number(p.max_products) : null,
        maxGalleryImages: Number(p.max_gallery_images || 5),
      }));
      const selectedPlanObj = rentalPlans.find((p) => p.id === data.rentalPlanId);
      const matchedPlan =
        livePlans.find((p) => p.id === data.rentalPlanId) ||
        livePlans.find((p) => selectedPlanObj && p.name === selectedPlanObj.name) ||
        livePlans[0];
      resolvedPlanId = matchedPlan?.id || null;
    } else {
      resolvedPlanId = null;
    }

    const chosenDept = liveDepts.find((d) => d.id === resolvedDeptId) || departments.find((d) => d.id === data.departmentId);
    const chosenPlan = livePlans.find((p) => p.id === resolvedPlanId) || rentalPlans.find((p) => p.id === data.rentalPlanId);
    const defaultCover = getCoverForDepartmentSlug(chosenDept?.slug);
    const durationDays = chosenPlan?.durationDays || 30;
    const expiresAtIso = new Date(Date.now() + durationDays * 86400000).toISOString();

    const baseSlug =
      data.businessName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `store-${Date.now()}`;

    const attemptInsert = async (slugToUse: string) =>
      supabase!
        .from('businesses')
        .insert({
          owner_id: authUserId,
          name: data.businessName,
          slug: slugToUse,
          department_id: resolvedDeptId,
          description: data.description,
          logo_initials: makeInitials(data.businessName),
          brand_color: '#0B1329',
          cover_banner_url: defaultCover,
          gallery_urls: [defaultCover],
          email: data.email,
          phone: data.phone,
          whatsapp: data.phone.replace(/[^0-9+]/g, ''),
          address: data.address,
          state: data.state,
          rental_plan_id: resolvedPlanId,
          status: 'pending',
          expires_at: expiresAtIso,
        })
        .select('*, products(*)')
        .single();

    let { data: bizRecord, error: bizErr } = await attemptInsert(baseSlug);

    // Retry with unique suffix if slug already exists
    if (bizErr && (bizErr.code === '23505' || bizErr.message.toLowerCase().includes('slug'))) {
      const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
      const retryRes = await attemptInsert(uniqueSlug);
      bizRecord = retryRes.data;
      bizErr = retryRes.error;
    }

    if (bizErr || !bizRecord) {
      return {
        ok: false,
        message: bizErr?.message || 'Could not create business space record in Supabase.',
      };
    }

    const mappedBiz = mapDbBusinessToModel(bizRecord as Record<string, any>, liveDepts, livePlans);
    setBusinesses((prev) => [mappedBiz, ...prev.filter((b) => b.id !== mappedBiz.id)]);
    appendActivity(mappedBiz.id, 'Application submitted', `Registered for ${mappedBiz.rentalPlanName}.`);

    await supabase.from('tenant_activities').insert({
      business_id: mappedBiz.id,
      action: 'Application submitted',
      detail: `Submitted space application for ${mappedBiz.rentalPlanName}.`,
    });

    return { ok: true, message: 'Business registered.', business: mappedBiz };
  };

  // Real Supabase Auth (strictly refuses to fake success when unconfigured)
  const loginWithSupabase = async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message: 'Supabase authentication is not configured in this environment. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or use the Demo Workspace preview controls below.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { ok: false, message: error?.message || 'Invalid credentials.' };
    }

    // Complete any pending business registration saved while waiting for email verification
    const pendingKey = getPendingBusinessKey(email);
    const pendingRaw = localStorage.getItem(pendingKey);
    if (pendingRaw) {
      try {
        const pendingPayload = JSON.parse(pendingRaw);
        const createdRes = await insertBusinessRecordForUser(data.user.id, pendingPayload);
        if (createdRes.ok) {
          localStorage.removeItem(pendingKey);
        }
      } catch {
        // Ignore malformed cached draft
      }
    }

    const [{ data: profile }, { data: ownedBiz }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle(),
      supabase.from('businesses').select('*, products(*)').eq('owner_id', data.user.id).limit(1).maybeSingle(),
    ]);

    const baseRole = (profile?.role as User['role']) || (data.user.user_metadata?.role as User['role']) || 'customer';
    const effectiveRole: User['role'] = baseRole === 'admin' ? 'admin' : ownedBiz ? 'tenant' : baseRole;

    if (ownedBiz) {
      const mapped = mapDbBusinessToModel(ownedBiz as Record<string, any>, departments, rentalPlans);
      setBusinesses((prev) => [mapped, ...prev.filter((b) => b.id !== mapped.id)]);
    }

    const loggedUser: User = {
      id: data.user.id,
      name: profile?.full_name || data.user.user_metadata?.full_name || data.user.email || 'User',
      email: data.user.email || email,
      role: effectiveRole,
      businessId: ownedBiz?.id,
      phone: profile?.phone || data.user.user_metadata?.phone,
      createdAt: new Date().toISOString().split('T')[0],
      isDemo: false,
    };

    setCurrentUser(loggedUser);
    setIsAuthModalOpen(false);
    if (effectiveRole === 'admin') setCurrentView('admin-dashboard');
    else if (effectiveRole === 'tenant') setCurrentView('tenant-dashboard');
    else setCurrentView('explore');

    showToast(pendingRaw && ownedBiz ? 'Email verified and business space submitted!' : `Signed in as ${loggedUser.name}`);
    return { ok: true, message: 'Signed in successfully.' };
  };

  const registerCustomerWithSupabase = async (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message: 'Supabase backend is not configured. Please use Demo Customer Preview or configure Supabase environment variables.',
      };
    }

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: { data: { full_name: data.fullName, role: 'customer', phone: data.phone } },
    });

    if (error || !authData.user) {
      return { ok: false, message: error?.message || 'Registration failed.' };
    }

    if (!authData.session) {
      return {
        ok: true,
        pendingVerification: true,
        message: `Account created! Please check ${data.email} to confirm your email address, then click Sign In.`,
      };
    }

    await supabase.from('profiles').upsert({
      id: authData.user.id,
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      role: 'customer',
    });

    setCurrentUser({
      id: authData.user.id,
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      role: 'customer',
      createdAt: new Date().toISOString().split('T')[0],
      isDemo: false,
    });
    setIsAuthModalOpen(false);
    setCurrentView('explore');
    showToast('Account registered via Supabase.');
    return { ok: true, message: 'Account created.' };
  };

  const registerBusinessWithSupabase = async (data: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    departmentId: string;
    description: string;
    state: string;
    address: string;
    rentalPlanId: string;
    password?: string;
  }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        message: 'Supabase backend is not configured. Use "Create Local Preview Storefront" below to test the tenant workflow locally.',
      };
    }

    // 1. Check if user already has an active authenticated Supabase session
    const { data: existingSessionData } = await supabase.auth.getSession();
    let activeUser = existingSessionData.session?.user || null;

    if (!activeUser) {
      if (!data.password || data.password.length < 6) {
        return { ok: false, message: 'Password must be at least 6 characters.' };
      }

      const { data: authData, error: signUpErr } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: { data: { full_name: data.fullName, role: 'tenant', phone: data.phone } },
      });

      if (signUpErr) {
        // If email is already registered, seamlessly attempt sign-in with the provided password
        if (signUpErr.message.toLowerCase().includes('already registered')) {
          const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
            email: data.email,
            password: data.password,
          });
          if (signInErr || !signInData.user) {
            return {
              ok: false,
              message: 'This email is already registered. Please switch to the Sign In tab with your password, then apply for your space.',
            };
          }
          activeUser = signInData.user;
        } else {
          return { ok: false, message: signUpErr.message };
        }
      } else if (authData.user && !authData.session) {
        // Email confirmation is enabled on Supabase: save draft and instruct user to verify & sign in
        localStorage.setItem(getPendingBusinessKey(data.email), JSON.stringify(data));
        return {
          ok: true,
          pendingVerification: true,
          message: `Account created! Please check ${data.email} to confirm your email address, then Sign In here—your "${data.businessName}" space application will submit automatically.`,
        };
      } else {
        activeUser = authData.user;
      }
    }

    if (!activeUser) {
      return { ok: false, message: 'Authentication session could not be established.' };
    }

    // 2. Insert business record under authenticated user
    const result = await insertBusinessRecordForUser(activeUser.id, data);
    if (!result.ok || !result.business) {
      return { ok: false, message: result.message };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', activeUser.id)
      .maybeSingle();

    setCurrentUser({
      id: activeUser.id,
      name: data.fullName || activeUser.user_metadata?.full_name || data.businessName,
      email: activeUser.email || data.email,
      phone: data.phone,
      role: profile?.role === 'admin' ? 'admin' : 'tenant',
      businessId: result.business.id,
      createdAt: new Date().toISOString().split('T')[0],
      isDemo: false,
    });
    setIsAuthModalOpen(false);
    setCurrentView('tenant-dashboard');
    showToast('Business space application submitted to Supabase!');
    return { ok: true, message: 'Business registered.' };
  };

  // Explicit Demo Mode helpers (transparently marked isDemo: true)
  const enterDemoMode = (role: 'customer' | 'tenant' | 'admin', businessId?: string) => {
    if (role === 'admin') {
      setCurrentUser({
        id: 'admin-1',
        name: 'Mall Administrator (Demo)',
        email: 'admin@tutorsemdigitalmall.example',
        role: 'admin',
        createdAt: '2026-09-01',
        isDemo: true,
      });
      setIsAuthModalOpen(false);
      setCurrentView('admin-dashboard');
      showToast('Entered Demo Administrator Console');
    } else if (role === 'tenant') {
      const targetBiz = businesses.find((b) => b.id === businessId) || businesses[0];
      setCurrentUser({
        id: targetBiz.ownerId,
        name: `${targetBiz.name} Owner (Demo)`,
        email: targetBiz.email,
        role: 'tenant',
        businessId: targetBiz.id,
        createdAt: targetBiz.createdAt,
        isDemo: true,
      });
      setIsAuthModalOpen(false);
      setCurrentView('tenant-dashboard');
      showToast(`Entered Demo Tenant Dashboard for ${targetBiz.name}`);
    } else {
      setCurrentUser({
        id: 'cust-1',
        name: 'Tunde Bakare (Demo)',
        email: 'tunde.customer@example.com',
        role: 'customer',
        createdAt: '2026-10-12',
        isDemo: true,
      });
      setIsAuthModalOpen(false);
      setCurrentView('explore');
      showToast('Entered Demo Customer Session');
    }
  };

  const createDemoBusinessPreview = (data: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    departmentId: string;
    description: string;
    state: string;
    address: string;
    rentalPlanId: string;
  }) => {
    const baseSlug = data.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'demo-store';
    const slug = businesses.some((b) => b.slug === baseSlug) ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const dept = departments.find((d) => d.id === data.departmentId);
    const plan = rentalPlans.find((p) => p.id === data.rentalPlanId);
    const newId = 'bus-' + Date.now();
    const ownerId = 'tenant-' + Date.now();
    const today = new Date().toISOString().split('T')[0];
    const duration = plan?.durationDays ?? 30;
    const expiresAt = new Date(Date.now() + duration * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const initials = data.businessName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'TD';

    const defaultCover =
      dept?.slug === 'fashion-clothing' ? ASSETS.fashion :
      dept?.slug === 'technology-electronics' ? ASSETS.tech :
      dept?.slug === 'food-restaurants' ? ASSETS.food :
      dept?.slug === 'education-learning' ? ASSETS.education :
      dept?.slug === 'real-estate' ? ASSETS.realEstate :
      dept?.slug === 'beauty-personal-care' ? ASSETS.beauty :
      dept?.slug === 'professional-services' ? ASSETS.legal :
      ASSETS.entertainment;

    const newBiz: Business = {
      id: newId,
      ownerId,
      name: data.businessName,
      slug,
      departmentId: data.departmentId,
      departmentName: dept?.name || 'General',
      description: data.description,
      logo: '',
      logoInitials: initials,
      brandColor: '#0B1329',
      coverBanner: defaultCover,
      galleryImages: [defaultCover],
      email: data.email,
      phone: data.phone,
      whatsapp: data.phone.replace(/[^0-9+]/g, ''),
      address: data.address || 'Commercial District',
      state: data.state || 'Lagos',
      socials: {},
      rentalPlanId: data.rentalPlanId,
      rentalPlanName: plan?.name || 'Basic Business Listing',
      status: settings.autoApproveBasic && data.rentalPlanId === 'plan-basic' ? 'approved' : 'pending',
      isVerified: settings.autoApproveBasic && data.rentalPlanId === 'plan-basic',
      isFeatured: false,
      products: [],
      createdAt: today,
      updatedAt: today,
      expiresAt,
      isDemoData: true,
    };

    const newUser: User = {
      id: ownerId,
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      role: 'tenant',
      businessId: newId,
      status: 'active',
      createdAt: today,
      isDemo: true,
    };

    const ref = 'TDM-DEMO-' + Math.floor(10000 + Math.random() * 90000);
    const amount = plan?.priceNGN ?? 0;

    setBusinesses((prev) => [newBiz, ...prev]);
    setUsers((prev) => [newUser, ...prev]);
    setSubscriptions((prev) => [
      {
        id: 'sub-' + Date.now(),
        businessId: newId,
        businessName: data.businessName,
        planId: data.rentalPlanId,
        planName: plan?.name || 'Basic Business Listing',
        amountNGN: amount,
        status: newBiz.status === 'approved' ? 'active' : 'pending',
        startDate: today,
        endDate: expiresAt,
        reference: ref,
      },
      ...prev,
    ]);
    setPayments((prev) => [
      {
        id: 'pay-' + Date.now(),
        businessId: newId,
        businessName: data.businessName,
        amountNGN: amount,
        status: 'pending',
        gateway: 'Paystack',
        reference: ref,
        date: today,
      },
      ...prev,
    ]);

    appendActivity(newId, 'Application submitted', `Registered for ${newBiz.rentalPlanName} (local preview).`);
    setCurrentUser(newUser);
    setIsAuthModalOpen(false);
    setCurrentView('tenant-dashboard');
    showToast('Demo storefront created and opened in Tenant Dashboard');
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setCurrentView('home');
    showToast('Signed out');
  };

  // Business / Tenant mutations (strictly check ownership or admin)
  const updateBusiness = (businessId: string, updatedData: Partial<Business>) => {
    const canEdit =
      currentUser?.role === 'admin' ||
      (currentUser?.role === 'tenant' && currentUser.businessId === businessId);
    if (!canEdit) {
      showToast('Unauthorized action: you can only edit your own business record.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    setBusinesses((prev) =>
      prev.map((b) => (b.id === businessId ? { ...b, ...updatedData, updatedAt: today } : b))
    );
    appendActivity(businessId, 'Profile updated', 'Business details were updated.');

    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      const dbPatch: Record<string, any> = {};
      if (updatedData.name !== undefined) dbPatch.name = updatedData.name;
      if (updatedData.departmentId !== undefined) dbPatch.department_id = updatedData.departmentId;
      if (updatedData.description !== undefined) dbPatch.description = updatedData.description;
      if (updatedData.phone !== undefined) dbPatch.phone = updatedData.phone;
      if (updatedData.whatsapp !== undefined) dbPatch.whatsapp = updatedData.whatsapp;
      if (updatedData.email !== undefined) dbPatch.email = updatedData.email;
      if (updatedData.address !== undefined) dbPatch.address = updatedData.address;
      if (updatedData.state !== undefined) dbPatch.state = updatedData.state;
      if (updatedData.coverBanner !== undefined) dbPatch.cover_banner_url = updatedData.coverBanner;
      if (updatedData.logo !== undefined) dbPatch.logo_url = updatedData.logo;
      if (updatedData.socials !== undefined) dbPatch.socials = updatedData.socials;
      if (updatedData.galleryImages !== undefined) dbPatch.gallery_urls = updatedData.galleryImages;

      if (Object.keys(dbPatch).length > 0) {
        supabase
          .from('businesses')
          .update(dbPatch)
          .eq('id', businessId)
          .then(({ error }) => {
            if (error) showToast(`Sync warning: ${error.message}`);
          });
      }
    }

    showToast('Business profile saved');
  };

  const addProduct = (businessId: string, product: Omit<ProductItem, 'id' | 'businessId'>) => {
    const biz = businesses.find((b) => b.id === businessId);
    const plan = rentalPlans.find((p) => p.id === biz?.rentalPlanId);
    if (plan?.maxProducts && biz && biz.products.length >= plan.maxProducts) {
      showToast(`Basic Listing is limited to ${plan.maxProducts} items. Upgrade to Full Storefront for unlimited catalog.`);
      return;
    }

    const tempId = 'prod-' + Date.now();
    const newProd: ProductItem = {
      ...product,
      id: tempId,
      businessId,
    };
    const today = new Date().toISOString().split('T')[0];
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId ? { ...b, products: [newProd, ...b.products], updatedAt: today } : b
      )
    );
    appendActivity(businessId, 'Product added', `Added "${product.name}" to catalog.`);

    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase
        .from('products')
        .insert({
          business_id: businessId,
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          image_url: product.image,
          is_available: product.isAvailable,
        })
        .select()
        .single()
        .then(({ data: inserted }) => {
          if (inserted) {
            setBusinesses((prev) =>
              prev.map((b) =>
                b.id === businessId
                  ? {
                      ...b,
                      products: b.products.map((p) => (p.id === tempId ? { ...p, id: String(inserted.id) } : p)),
                    }
                  : b
              )
            );
          }
        });
    }

    showToast('Item added to catalog');
  };

  const updateProduct = (businessId: string, productId: string, updated: Partial<ProductItem>) => {
    const today = new Date().toISOString().split('T')[0];
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId
          ? {
              ...b,
              updatedAt: today,
              products: b.products.map((p) => (p.id === productId ? { ...p, ...updated } : p)),
            }
          : b
      )
    );

    if (isSupabaseConfigured && supabase && UUID_REGEX.test(productId)) {
      const patch: Record<string, any> = {};
      if (updated.name !== undefined) patch.name = updated.name;
      if (updated.description !== undefined) patch.description = updated.description;
      if (updated.price !== undefined) patch.price = updated.price;
      if (updated.category !== undefined) patch.category = updated.category;
      if (updated.image !== undefined) patch.image_url = updated.image;
      if (updated.isAvailable !== undefined) patch.is_available = updated.isAvailable;
      supabase.from('products').update(patch).eq('id', productId).then(() => {});
    }

    showToast('Product updated');
  };

  const deleteProduct = (businessId: string, productId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId
          ? { ...b, updatedAt: today, products: b.products.filter((p) => p.id !== productId) }
          : b
      )
    );
    appendActivity(businessId, 'Product removed', 'Removed an item from the catalog.');

    if (isSupabaseConfigured && supabase && UUID_REGEX.test(productId)) {
      supabase.from('products').delete().eq('id', productId).then(() => {});
    }

    showToast('Item removed');
  };

  const addGalleryImage = (businessId: string, imageUrl: string) => {
    const biz = businesses.find((b) => b.id === businessId);
    const plan = rentalPlans.find((p) => p.id === biz?.rentalPlanId);
    if (plan && biz && biz.galleryImages.length >= plan.maxGalleryImages) {
      showToast(`Gallery limit reached (${plan.maxGalleryImages} images for ${plan.name}).`);
      return;
    }
    const nextGallery = biz ? [...biz.galleryImages, imageUrl] : [imageUrl];
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId ? { ...b, galleryImages: nextGallery } : b
      )
    );
    appendActivity(businessId, 'Gallery updated', 'Uploaded a new business image.');

    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase.from('businesses').update({ gallery_urls: nextGallery }).eq('id', businessId).then(() => {});
    }

    showToast('Image added to gallery');
  };

  const removeGalleryImage = (businessId: string, index: number) => {
    const biz = businesses.find((b) => b.id === businessId);
    const nextGallery = biz ? biz.galleryImages.filter((_, i) => i !== index) : [];
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId
          ? { ...b, galleryImages: nextGallery }
          : b
      )
    );

    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase.from('businesses').update({ gallery_urls: nextGallery }).eq('id', businessId).then(() => {});
    }

    showToast('Gallery image removed');
  };

  const requestPlanUpgrade = (businessId: string, planId: string) => {
    const plan = rentalPlans.find((p) => p.id === planId);
    if (!plan) return;
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId ? { ...b, rentalPlanId: plan.id, rentalPlanName: plan.name } : b
      )
    );
    appendActivity(businessId, 'Rental plan changed', `Switched rental plan to ${plan.name}.`);

    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase.from('businesses').update({ rental_plan_id: plan.id }).eq('id', businessId).then(() => {});
    }

    showToast(`Plan updated to ${plan.name}. Complete Paystack payment when live.`);
  };

  // Admin actions (strictly checked)
  const requireAdmin = () => {
    if (currentUser?.role !== 'admin') {
      showToast('Administrator privileges required.');
      return false;
    }
    return true;
  };

  const approveBusiness = (businessId: string) => {
    if (!requireAdmin()) return;
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId ? { ...b, status: 'approved', isVerified: true } : b
      )
    );
    setSubscriptions((prev) =>
      prev.map((s) => (s.businessId === businessId ? { ...s, status: 'active' } : s))
    );
    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase.from('businesses').update({ status: 'approved', is_verified: true }).eq('id', businessId).then(() => {});
    }
    showToast('Business approved and published in directory');
  };

  const rejectBusiness = (businessId: string) => {
    if (!requireAdmin()) return;
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId ? { ...b, status: 'rejected', isVerified: false, isFeatured: false } : b
      )
    );
    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase
        .from('businesses')
        .update({ status: 'rejected', is_verified: false, is_featured: false })
        .eq('id', businessId)
        .then(() => {});
    }
    showToast('Business application rejected');
  };

  const suspendBusiness = (businessId: string) => {
    if (!requireAdmin()) return;
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId ? { ...b, status: 'suspended', isFeatured: false } : b
      )
    );
    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase.from('businesses').update({ status: 'suspended', is_featured: false }).eq('id', businessId).then(() => {});
    }
    showToast('Business storefront suspended');
  };

  const deleteBusiness = (businessId: string) => {
    if (!requireAdmin()) return;
    setBusinesses((prev) => prev.filter((b) => b.id !== businessId));
    setSubscriptions((prev) => prev.filter((s) => s.businessId !== businessId));
    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase.from('businesses').delete().eq('id', businessId).then(() => {});
    }
    showToast('Business record deleted');
  };

  const toggleFeaturedBusiness = (businessId: string) => {
    if (!requireAdmin()) return;
    const current = businesses.find((b) => b.id === businessId);
    const nextVal = !current?.isFeatured;
    setBusinesses((prev) =>
      prev.map((b) => (b.id === businessId ? { ...b, isFeatured: nextVal } : b))
    );
    if (isSupabaseConfigured && supabase && UUID_REGEX.test(businessId)) {
      supabase.from('businesses').update({ is_featured: nextVal }).eq('id', businessId).then(() => {});
    }
    showToast('Featured storefront status updated');
  };

  const addDepartment = (dept: Omit<Department, 'id' | 'slug'>) => {
    if (!requireAdmin()) return;
    const slug = dept.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const id = 'dept-' + Date.now();
    setDepartments((prev) => [...prev, { ...dept, id, slug }]);
    if (isSupabaseConfigured && supabase) {
      supabase.from('departments').insert({ id, name: dept.name, slug, description: dept.description, icon_name: dept.iconName }).then(() => {});
    }
    showToast('Department created');
  };

  const updateDepartment = (id: string, data: Partial<Department>) => {
    if (!requireAdmin()) return;
    setDepartments((prev) => prev.map((d) => (d.id === id ? { ...d, ...data } : d)));
    if (isSupabaseConfigured && supabase) {
      supabase.from('departments').update({ name: data.name, description: data.description, icon_name: data.iconName }).eq('id', id).then(() => {});
    }
    showToast('Department updated');
  };

  const deleteDepartment = (id: string) => {
    if (!requireAdmin()) return;
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    if (isSupabaseConfigured && supabase) {
      supabase.from('departments').delete().eq('id', id).then(() => {});
    }
    showToast('Department deleted');
  };

  const updateRentalPlan = (planId: string, updates: Partial<RentalPlan>) => {
    if (!requireAdmin()) return;
    setRentalPlans((prev) => prev.map((p) => (p.id === planId ? { ...p, ...updates } : p)));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('rental_plans')
        .update({
          name: updates.name,
          audience_label: updates.audienceLabel,
          price_ngn: updates.priceNGN,
          duration_days: updates.durationDays,
          description: updates.description,
          features: updates.features,
          max_products: updates.maxProducts,
          max_gallery_images: updates.maxGalleryImages,
        })
        .eq('id', planId)
        .then(() => {});
    }
    showToast('Rental plan updated');
  };

  const createRentalPlan = (plan: Omit<RentalPlan, 'id'>) => {
    if (!requireAdmin()) return;
    const id = 'plan-' + Date.now();
    setRentalPlans((prev) => [...prev, { ...plan, id }]);
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('rental_plans')
        .insert({
          id,
          name: plan.name,
          audience_label: plan.audienceLabel,
          price_ngn: plan.priceNGN,
          duration_days: plan.durationDays,
          description: plan.description,
          features: plan.features,
          max_products: plan.maxProducts,
          max_gallery_images: plan.maxGalleryImages,
        })
        .then(() => {});
    }
    showToast('New rental plan added');
  };

  const updateSubscriptionStatus = (subId: string, status: Subscription['status'], extendDays?: number) => {
    if (!requireAdmin()) return;
    setSubscriptions((prev) =>
      prev.map((s) => {
        if (s.id !== subId) return s;
        let nextEnd = s.endDate;
        if (extendDays && extendDays > 0) {
          const base = new Date(s.endDate).getTime() || Date.now();
          nextEnd = new Date(base + extendDays * 86400000).toISOString().split('T')[0];
        }
        return { ...s, status, endDate: nextEnd };
      })
    );
    showToast('Subscription record updated');
  };

  const toggleUserStatus = (userId: string) => {
    if (!requireAdmin()) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'suspended' ? 'active' : 'suspended' } : u
      )
    );
    showToast('User account status updated');
  };

  const updateSettings = (newSettings: Partial<AdminSettings>) => {
    if (!requireAdmin()) return;
    setSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      if (isSupabaseConfigured && supabase) {
        supabase
          .from('site_settings')
          .upsert({
            id: 1,
            site_name: merged.siteName,
            support_email: merged.supportEmail,
            support_phone: merged.supportPhone,
            support_address: merged.supportAddress,
            paystack_public_key: merged.paystackPublicKey,
            maintenance_mode: merged.maintenanceMode,
            auto_approve_basic: merged.autoApproveBasic,
          })
          .then(() => {});
      }
      return merged;
    });
    showToast('Website settings saved');
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        activeStoreSlug,
        openStorefront,
        globalSearchQuery,
        setGlobalSearchQuery,
        selectedDepartmentFilter,
        setSelectedDepartmentFilter,
        isSupabaseConnected: isSupabaseConfigured,
        currentUser,
        users,
        loginWithSupabase,
        registerCustomerWithSupabase,
        registerBusinessWithSupabase,
        enterDemoMode,
        createDemoBusinessPreview,
        logout,
        businesses,
        departments,
        rentalPlans,
        subscriptions,
        payments,
        activities,
        settings,
        updateBusiness,
        addProduct,
        updateProduct,
        deleteProduct,
        addGalleryImage,
        removeGalleryImage,
        requestPlanUpgrade,
        approveBusiness,
        rejectBusiness,
        suspendBusiness,
        deleteBusiness,
        toggleFeaturedBusiness,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        updateRentalPlan,
        createRentalPlan,
        updateSubscriptionStatus,
        toggleUserStatus,
        updateSettings,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalDefaultTab,
        setAuthModalDefaultTab,
        authModalPreselectedPlan,
        setAuthModalPreselectedPlan,
        isSupabaseModalOpen,
        setIsSupabaseModalOpen,
        isPaystackModalOpen,
        setIsPaystackModalOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
