import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Business } from '../types';
import {
  Building2,
  Users,
  Clock,
  CreditCard,
  Settings,
  Database,
  Shield,
  LogOut,
  Search,
  Star,
  DollarSign,
  Store,
  Layers,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Trash2,
  Edit3,
  BarChart3,
  Menu,
  X,
  ArrowLeft,
  Lock,
  Plus,
} from 'lucide-react';

type AdminTab =
  | 'overview'
  | 'businesses'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'departments'
  | 'plans'
  | 'subscriptions'
  | 'payments'
  | 'featured'
  | 'users'
  | 'reports'
  | 'settings';

export const AdminDashboardView: React.FC = () => {
  const {
    currentUser,
    businesses,
    departments,
    rentalPlans,
    subscriptions,
    payments,
    users,
    settings,
    approveBusiness,
    rejectBusiness,
    suspendBusiness,
    deleteBusiness,
    updateBusiness,
    toggleFeaturedBusiness,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    updateRentalPlan,
    updateSubscriptionStatus,
    toggleUserStatus,
    updateSettings,
    setIsSupabaseModalOpen,
    setIsPaystackModalOpen,
    logout,
    setCurrentView,
    setIsAuthModalOpen,
    setAuthModalDefaultTab,
    openStorefront,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Search & Pagination for Businesses
  const [bizSearch, setBizSearch] = useState('');
  const [bizPage, setBizPage] = useState(1);
  const pageSize = 6;

  // Confirmation dialog state
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Edit Business Modal State
  const [editingBiz, setEditingBiz] = useState<Business | null>(null);

  // Department CRUD State
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);

  // Rental Plan Edit State
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planPriceInput, setPlanPriceInput] = useState('');
  const [planDurationInput, setPlanDurationInput] = useState('30');
  const [planDescInput, setPlanDescInput] = useState('');

  // Website Settings Form State
  const [siteName, setSiteName] = useState(settings.siteName);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [supportPhone, setSupportPhone] = useState(settings.supportPhone);
  const [supportAddress, setSupportAddress] = useState(settings.supportAddress);
  const [paystackKey, setPaystackKey] = useState(settings.paystackPublicKey);
  const [autoApproveBasic, setAutoApproveBasic] = useState(settings.autoApproveBasic);

  // Subscriptions & Payments filter
  const [subSearch, setSubSearch] = useState('');

  // Filtered businesses for active directory tabs
  const pendingList = useMemo(() => businesses.filter((b) => b.status === 'pending'), [businesses]);
  const approvedList = useMemo(() => businesses.filter((b) => b.status === 'approved'), [businesses]);
  const rejectedList = useMemo(
    () => businesses.filter((b) => b.status === 'rejected' || b.status === 'suspended'),
    [businesses]
  );

  const activeSubsCount = subscriptions.filter((s) => s.status === 'active').length;
  const expiredSubsCount = subscriptions.filter((s) => s.status === 'expired').length;
  const totalRevenue = payments
    .filter((p) => p.status === 'success')
    .reduce((acc, curr) => acc + curr.amountNGN, 0);

  const filteredBusinesses = useMemo(() => {
    const base =
      activeTab === 'pending'
        ? pendingList
        : activeTab === 'approved'
        ? approvedList
        : activeTab === 'rejected'
        ? rejectedList
        : businesses;
    const q = bizSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.departmentName.toLowerCase().includes(q) ||
        b.state.toLowerCase().includes(q)
    );
  }, [activeTab, businesses, pendingList, approvedList, rejectedList, bizSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredBusinesses.length / pageSize));
  const paginatedBusinesses = filteredBusinesses.slice((bizPage - 1) * pageSize, bizPage * pageSize);

  // Strict Authorization Guard
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 max-w-md w-full text-center space-y-4 shadow-sm">
          <Lock className="w-10 h-10 text-[#9F6F09] mx-auto" />
          <h1 className="text-xl font-extrabold text-[#0B1329]">Administrator Authorization Required</h1>
          <p className="text-sm text-slate-600">
            This management console is restricted to authorized TUTORSEM DIGITAL MALL administrators.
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

  const sidebarItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <Store className="w-4 h-4" /> },
    { id: 'businesses', label: 'Businesses', icon: <Building2 className="w-4 h-4" /> },
    { id: 'pending', label: 'Pending Applications', icon: <Clock className="w-4 h-4" />, badge: pendingList.length },
    { id: 'approved', label: 'Approved Businesses', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'rejected', label: 'Rejected & Suspended', icon: <XCircle className="w-4 h-4" /> },
    { id: 'departments', label: 'Departments', icon: <Layers className="w-4 h-4" /> },
    { id: 'plans', label: 'Rental Plans', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'subscriptions', label: 'Subscriptions', icon: <Clock className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'featured', label: 'Featured Businesses', icon: <Star className="w-4 h-4" /> },
    { id: 'users', label: 'Customers & Users', icon: <Users className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Website Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setBizPage(1);
    setMobileNavOpen(false);
  };

  const renderBusinessTable = (heading: string, subtitle: string) => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1329]">{heading}</h1>
          <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={bizSearch}
            onChange={(e) => {
              setBizSearch(e.target.value);
              setBizPage(1);
            }}
            placeholder="Search name, state, or email..."
            className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B1329]"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Business</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Plan</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedBusinesses.map((biz) => (
                <tr key={biz.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-[#0B1329]">{biz.name}</div>
                    <div className="text-xs text-slate-500">{biz.email}</div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{biz.departmentName}</td>
                  <td className="px-5 py-3.5 text-slate-600">{biz.state}</td>
                  <td className="px-5 py-3.5 text-slate-700 font-medium">{biz.rentalPlanName}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${
                        biz.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : biz.status === 'pending'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {biz.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openStorefront(biz.slug)}
                        className="px-2.5 py-1.5 rounded border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingBiz(biz)}
                        className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-600"
                        title="Edit business"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {biz.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              title: 'Approve Business',
                              message: `Approve "${biz.name}" and make its storefront visible in the public mall directory?`,
                              onConfirm: () => approveBusiness(biz.id),
                            })
                          }
                          className="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Approve
                        </button>
                      )}
                      {biz.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              title: 'Reject Application',
                              message: `Reject application for "${biz.name}"?`,
                              onConfirm: () => rejectBusiness(biz.id),
                            })
                          }
                          className="px-2.5 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                        >
                          Reject
                        </button>
                      )}
                      {biz.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              title: 'Suspend Storefront',
                              message: `Temporarily suspend "${biz.name}" from public directory listings?`,
                              onConfirm: () => suspendBusiness(biz.id),
                            })
                          }
                          className="p-1.5 rounded border border-amber-200 hover:bg-amber-50 text-amber-700"
                          title="Suspend business"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: 'Delete Business Record',
                            message: `Permanently remove "${biz.name}" and its catalog? This cannot be undone.`,
                            onConfirm: () => deleteBusiness(biz.id),
                          })
                        }
                        className="p-1.5 rounded border border-rose-200 hover:bg-rose-50 text-rose-600"
                        title="Delete business"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedBusinesses.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No business records match this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
            <span className="tabular-nums">
              Page {bizPage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={bizPage <= 1}
                onClick={() => setBizPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded border border-slate-300 bg-white disabled:opacity-40 font-semibold"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={bizPage >= totalPages}
                onClick={() => setBizPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded border border-slate-300 bg-white disabled:opacity-40 font-semibold"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#0B1329] text-white px-4 py-3 flex items-center justify-between border-b border-white/10 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#E0AD2B] text-[#0B1329] flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm">Mall Admin Console</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg hover:bg-white/10"
          aria-label="Toggle admin menu"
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
        <div className="space-y-5">
          <div className="hidden lg:flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-9 h-9 rounded-lg bg-[#E0AD2B] text-[#0B1329] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Mall Administration</div>
              <div className="text-xs text-slate-400">TUTORSEM DIGITAL MALL</div>
            </div>
          </div>

          <nav aria-label="Admin navigation" className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#E0AD2B] text-[#0B1329] font-bold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-5 mt-5 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Mall</span>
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

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1200px]">
        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9F6F09]">
                Platform Control Center
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1329] mt-1">
                Mall Administration Overview
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Total Registered Businesses</div>
                <div className="text-3xl font-extrabold text-[#0B1329] mt-1.5 tabular-nums">
                  {businesses.length}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Approved Businesses</div>
                <div className="text-3xl font-extrabold text-emerald-700 mt-1.5 tabular-nums">
                  {approvedList.length}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Pending Applications</div>
                <div className="text-3xl font-extrabold text-[#9F6F09] mt-1.5 tabular-nums">
                  {pendingList.length}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Active Subscriptions</div>
                <div className="text-3xl font-extrabold text-[#0B1329] mt-1.5 tabular-nums">
                  {activeSubsCount}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Expired Subscriptions</div>
                <div className="text-3xl font-extrabold text-rose-700 mt-1.5 tabular-nums">
                  {expiredSubsCount}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">Payment Records</div>
                <div className="text-2xl font-extrabold text-[#0B1329] mt-1.5 tabular-nums">
                  {payments.length}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    (₦{totalRevenue.toLocaleString()} settled)
                  </span>
                </div>
              </div>
            </div>

            {pendingList.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#0B1329]">
                    {pendingList.length} Pending Business {pendingList.length === 1 ? 'Application' : 'Applications'}
                  </h2>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Review applicant details and approve verified storefronts for directory listing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('pending')}
                  className="px-5 py-2.5 rounded-lg bg-[#0B1329] text-white text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
                >
                  Review Queue
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'businesses' &&
          renderBusinessTable('All Registered Businesses', 'Search, edit, approve, suspend, or remove business tenants.')}
        {activeTab === 'pending' &&
          renderBusinessTable('Pending Applications', 'Applications awaiting administrative review and verification.')}
        {activeTab === 'approved' &&
          renderBusinessTable('Approved Businesses', 'Active storefronts currently published in the mall directory.')}
        {activeTab === 'rejected' &&
          renderBusinessTable('Rejected & Suspended Businesses', 'Inactive applications and suspended tenant spaces.')}

        {/* Departments Management */}
        {activeTab === 'departments' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Manage Departments</h1>
              <p className="text-sm text-slate-600 mt-1">Create or update commercial mall wings.</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newDeptName.trim()) return;
                if (editingDeptId) {
                  updateDepartment(editingDeptId, {
                    name: newDeptName.trim(),
                    description: newDeptDesc.trim(),
                  });
                  setEditingDeptId(null);
                } else {
                  addDepartment({
                    name: newDeptName.trim(),
                    description: newDeptDesc.trim() || 'Commercial wing in Tutorsem Digital Mall.',
                    iconName: 'Store',
                  });
                }
                setNewDeptName('');
                setNewDeptDesc('');
              }}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm"
            >
              <h2 className="text-sm font-bold text-[#0B1329] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#9F6F09]" />
                <span>{editingDeptId ? 'Edit Department' : 'Create Department'}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  placeholder="Department Name"
                  className="px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="text"
                  value={newDeptDesc}
                  onChange={(e) => setNewDeptDesc(e.target.value)}
                  placeholder="Short description"
                  className="px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#0B1329] text-white text-xs font-semibold"
                >
                  {editingDeptId ? 'Save Department' : 'Add Department'}
                </button>
                {editingDeptId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDeptId(null);
                      setNewDeptName('');
                      setNewDeptDesc('');
                    }}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departments.map((dept) => {
                const count = businesses.filter((b) => b.departmentId === dept.id).length;
                return (
                  <div
                    key={dept.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4 shadow-sm"
                  >
                    <div>
                      <h3 className="font-bold text-[#0B1329] text-sm">{dept.name}</h3>
                      <p className="text-xs text-slate-600 mt-1">{dept.description}</p>
                      <p className="text-xs text-slate-400 mt-2 tabular-nums">{count} businesses assigned</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDeptId(dept.id);
                          setNewDeptName(dept.name);
                          setNewDeptDesc(dept.description);
                        }}
                        className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-600"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: 'Delete Department',
                            message: `Remove "${dept.name}" from mall departments?`,
                            onConfirm: () => deleteDepartment(dept.id),
                          })
                        }
                        className="p-1.5 rounded border border-rose-200 hover:bg-rose-50 text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Rental Plans Management */}
        {activeTab === 'plans' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Rental Plans & Pricing</h1>
              <p className="text-sm text-slate-600 mt-1">
                Configure rental prices (NGN) and subscription periods. Clear price to hide fixed rates publicly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rentalPlans.map((plan) => (
                <div key={plan.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#0B1329]">{plan.name}</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlanId(plan.id);
                        setPlanPriceInput(plan.priceNGN ? String(plan.priceNGN) : '');
                        setPlanDurationInput(String(plan.durationDays || 30));
                        setPlanDescInput(plan.description);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Configure</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-600">{plan.description}</p>
                  <div className="text-2xl font-extrabold text-[#9F6F09] tabular-nums">
                    {plan.priceNGN
                      ? `₦${plan.priceNGN.toLocaleString()} / ${plan.durationDays || 30} days`
                      : 'Unset (Admin Quote Required)'}
                  </div>

                  {editingPlanId === plan.id && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        updateRentalPlan(plan.id, {
                          priceNGN: planPriceInput ? Number(planPriceInput) : null,
                          durationDays: Number(planDurationInput) || 30,
                          description: planDescInput,
                        });
                        setEditingPlanId(null);
                      }}
                      className="pt-4 border-t border-slate-200 space-y-3"
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Price (NGN)</label>
                          <input
                            type="number"
                            min="0"
                            value={planPriceInput}
                            onChange={(e) => setPlanPriceInput(e.target.value)}
                            placeholder="Leave blank to unset"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Days)</label>
                          <input
                            type="number"
                            min="1"
                            value={planDurationInput}
                            onChange={(e) => setPlanDurationInput(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Summary</label>
                        <textarea
                          rows={2}
                          value={planDescInput}
                          onChange={(e) => setPlanDescInput(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-lg bg-[#0B1329] text-white text-xs font-semibold"
                        >
                          Save Pricing
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPlanId(null)}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Subscriptions */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-[#0B1329]">Subscription Records</h1>
                <p className="text-sm text-slate-600 mt-1">Manage active, pending, and expired tenant subscriptions.</p>
              </div>
              <input
                type="text"
                value={subSearch}
                onChange={(e) => setSubSearch(e.target.value)}
                placeholder="Filter by business or ref..."
                className="px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-sm w-full sm:w-64"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <tr>
                      <th className="px-5 py-3.5">Business</th>
                      <th className="px-5 py-3.5">Plan</th>
                      <th className="px-5 py-3.5 text-right">Amount</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">End Date</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {subscriptions
                      .filter(
                        (s) =>
                          s.businessName.toLowerCase().includes(subSearch.toLowerCase()) ||
                          s.reference.toLowerCase().includes(subSearch.toLowerCase())
                      )
                      .map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/80">
                          <td className="px-5 py-3.5 font-bold text-[#0B1329]">{sub.businessName}</td>
                          <td className="px-5 py-3.5 text-slate-700">{sub.planName}</td>
                          <td className="px-5 py-3.5 text-right font-bold tabular-nums">
                            ₦{sub.amountNGN.toLocaleString()}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-semibold uppercase text-xs text-slate-700">{sub.status}</span>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600 tabular-nums">{sub.endDate}</td>
                          <td className="px-5 py-3.5 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => updateSubscriptionStatus(sub.id, 'active', 30)}
                              className="px-2.5 py-1 rounded bg-[#0B1329] text-white text-xs font-semibold"
                            >
                              +30d Active
                            </button>
                            {sub.status !== 'expired' && (
                              <button
                                type="button"
                                onClick={() => updateSubscriptionStatus(sub.id, 'expired')}
                                className="px-2.5 py-1 rounded border border-slate-300 text-xs font-semibold text-slate-700"
                              >
                                Mark Expired
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Payments */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Payment Records</h1>
              <p className="text-sm text-slate-600 mt-1">
                Server-verified Paystack and transfer reference ledger.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <tr>
                      <th className="px-5 py-3.5">Reference</th>
                      <th className="px-5 py-3.5">Business</th>
                      <th className="px-5 py-3.5">Gateway</th>
                      <th className="px-5 py-3.5 text-right">Amount</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.map((pay) => (
                      <tr key={pay.id} className="hover:bg-slate-50/80">
                        <td className="px-5 py-3.5 font-mono text-xs text-[#0B1329]">{pay.reference}</td>
                        <td className="px-5 py-3.5 font-bold text-[#0B1329]">{pay.businessName}</td>
                        <td className="px-5 py-3.5 text-slate-700">{pay.gateway}</td>
                        <td className="px-5 py-3.5 text-right font-bold tabular-nums">
                          ₦{pay.amountNGN.toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 uppercase text-xs font-bold">{pay.status}</td>
                        <td className="px-5 py-3.5 text-slate-600 tabular-nums">{pay.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Featured Businesses */}
        {activeTab === 'featured' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Featured Businesses</h1>
              <p className="text-sm text-slate-600 mt-1">
                Select which approved storefronts appear on the homepage Featured Storefronts showcase.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {approvedList.map((biz) => (
                <div
                  key={biz.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-4 shadow-sm"
                >
                  <div>
                    <h3 className="font-bold text-[#0B1329] text-sm">{biz.name}</h3>
                    <p className="text-xs text-slate-500">
                      {biz.departmentName} · {biz.state}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFeaturedBusiness(biz.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                      biz.isFeatured
                        ? 'bg-[#E0AD2B] text-[#0B1329]'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${biz.isFeatured ? 'fill-current' : ''}`} />
                    <span>{biz.isFeatured ? 'Featured' : 'Feature'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customers & Users */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Customers & Users</h1>
              <p className="text-sm text-slate-600 mt-1">Directory of registered platform accounts and roles.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <tr>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-5 py-3.5 font-bold text-[#0B1329]">{u.name}</td>
                        <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                        <td className="px-5 py-3.5 uppercase text-xs font-semibold text-[#9F6F09]">{u.role}</td>
                        <td className="px-5 py-3.5 capitalize text-xs font-semibold">{u.status || 'active'}</td>
                        <td className="px-5 py-3.5 text-right">
                          {u.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => toggleUserStatus(u.id)}
                              className="px-3 py-1 rounded border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                            >
                              {u.status === 'suspended' ? 'Restore' : 'Suspend'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Reports */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Marketplace Reports</h1>
              <p className="text-sm text-slate-600 mt-1">Department distribution and rental plan breakdown.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h2 className="text-base font-bold text-[#0B1329]">Businesses by Department</h2>
              <div className="space-y-3">
                {departments.map((d) => {
                  const count = businesses.filter((b) => b.departmentId === d.id).length;
                  const pct = businesses.length ? Math.round((count / businesses.length) * 100) : 0;
                  return (
                    <div key={d.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700">{d.name}</span>
                        <span className="text-[#0B1329] tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#0B1329] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Website Settings + Admin-Only Integrations */}
        {activeTab === 'settings' && (
          <div className="space-y-8 max-w-3xl">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1329]">Website Settings & Integrations</h1>
              <p className="text-sm text-slate-600 mt-1">
                Configure public contact information, governance rules, and backend integrations.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateSettings({
                  siteName,
                  supportEmail,
                  supportPhone,
                  supportAddress,
                  paystackPublicKey: paystackKey,
                  autoApproveBasic,
                });
              }}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Name</label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    placeholder="support@yourdomain.ng"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Support Phone</label>
                  <input
                    type="text"
                    value={supportPhone}
                    onChange={(e) => setSupportPhone(e.target.value)}
                    placeholder="+234 ..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Paystack Public Key</label>
                  <input
                    type="text"
                    value={paystackKey}
                    onChange={(e) => setPaystackKey(e.target.value)}
                    placeholder="pk_live_... or pk_test_..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Office / Mall Address</label>
                <input
                  type="text"
                  value={supportAddress}
                  onChange={(e) => setSupportAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 pt-1">
                <input
                  type="checkbox"
                  checked={autoApproveBasic}
                  onChange={(e) => setAutoApproveBasic(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Auto-approve Basic Business Listing applications</span>
              </label>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#0B1329] hover:bg-[#131F42] text-white text-sm font-semibold"
              >
                Save Settings
              </button>
            </form>

            {/* Admin/Developer Technical Architecture Guides (Moved out of public header) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h2 className="text-base font-bold text-[#0B1329]">
                Backend & Payment Integration Blueprints
              </h2>
              <p className="text-xs text-slate-600">
                Inspect Supabase PostgreSQL schema/RLS policies and server-side Paystack verification architecture.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setIsSupabaseModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-semibold"
                >
                  <Database className="w-4 h-4 text-blue-600" />
                  <span>Supabase Schema & RLS Guide</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaystackModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold"
                >
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  <span>Paystack Verification Guide</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Edit Business Modal */}
      {editingBiz && (
        <div className="fixed inset-0 z-50 bg-[#070D1D]/70 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold text-[#0B1329]">Edit Business Record</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateBusiness(editingBiz.id, {
                  name: editingBiz.name,
                  state: editingBiz.state,
                  address: editingBiz.address,
                  description: editingBiz.description,
                });
                setEditingBiz(null);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={editingBiz.name}
                  onChange={(e) => setEditingBiz({ ...editingBiz, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={editingBiz.state}
                    onChange={(e) => setEditingBiz({ ...editingBiz, state: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={editingBiz.address}
                    onChange={(e) => setEditingBiz({ ...editingBiz, address: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingBiz.description}
                  onChange={(e) => setEditingBiz({ ...editingBiz, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBiz(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0B1329] text-white text-xs font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-[#070D1D]/70 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold text-[#0B1329]">{confirmAction.title}</h2>
            <p className="text-sm text-slate-600">{confirmAction.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
                className="px-5 py-2 rounded-lg bg-[#0B1329] text-white text-xs font-semibold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
