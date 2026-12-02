import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Briefcase,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  ExternalLink,
  Eye,
  FileText,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import { SERVICES_CATALOG } from '../../shared/catalog.js';
import { MENU_ITEMS } from '../../shared/menuCatalog.js';
import { formatKES, getBalanceDueDate, getWhatsAppUrl } from '../config/config';
import {
  adminLogin,
  adminLogout,
  checkAdminSession,
  fetchAdminBookings,
  fetchAdminFoodOrders,
  fetchAdminInquiries,
  fetchLiveCatalog,
  updateAdminBookingStatus,
  updateAdminFoodOrder,
  updateAdminInquiryStatus,
} from '../services/paymentHandlers';
import AdminCatalogEditor from '../components/AdminCatalogEditor';
import AdminCollectionsHub from '../components/AdminCollectionsHub';
import BrandLogo from '../components/BrandLogo';
import StatusBadge from '../components/StatusBadge';
import ReceiptView from '../components/ReceiptView';

const STATUS_FILTERS = ['All', 'Paid', 'Deposit Paid', 'Pending Verification', 'Quote Requested'];

export default function AdminPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');

  // Sign-in form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Live operations & CMS catalog state
  // Collections: 'collections' | Services ('services','bookings','schedule','inquiries') | Foods ('menu','orders')
  const [activeTab, setActiveTab] = useState('collections');
  const [bookings, setBookings] = useState([]);
  const [foodOrders, setFoodOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [menuItems, setMenuItems] = useState(MENU_ITEMS);
  const [services, setServices] = useState(SERVICES_CATALOG);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [busyRef, setBusyRef] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [inspectBooking, setInspectBooking] = useState(null);
  const [todayIso] = useState(() => new Date().toISOString().slice(0, 10));

  const loadAllOperations = useCallback(async () => {
    setDataLoading(true);
    setActionError('');
    const [bRes, iRes, oRes, cRes] = await Promise.all([
      fetchAdminBookings(),
      fetchAdminInquiries(),
      fetchAdminFoodOrders(),
      fetchLiveCatalog(),
    ]);
    setDataLoading(false);

    if (bRes.status === 401 || iRes.status === 401 || oRes.status === 401) {
      setAuthenticated(false);
      setBookings([]);
      setInquiries([]);
      setFoodOrders([]);
      return;
    }

    if (!bRes.ok) {
      setActionError(bRes.error || 'Could not load bookings from server.');
    } else {
      setBookings(Array.isArray(bRes.bookings) ? bRes.bookings : []);
    }

    if (iRes.ok) {
      setInquiries(Array.isArray(iRes.inquiries) ? iRes.inquiries : []);
    }

    if (oRes.ok) {
      setFoodOrders(Array.isArray(oRes.orders) ? oRes.orders : []);
    }

    if (cRes.ok) {
      if (Array.isArray(cRes.menuItems) && cRes.menuItems.length > 0) {
        setMenuItems(cRes.menuItems);
      }
      if (Array.isArray(cRes.services) && cRes.services.length > 0) {
        setServices(cRes.services);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      const session = await checkAdminSession();
      if (!active) return;
      setAuthLoading(false);
      if (session.ok && session.authenticated) {
        setAuthenticated(true);
        setAdminEmail(session.email || '');
        loadAllOperations();
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [loadAllOperations]);

  useEffect(() => {
    if (!inspectBooking) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setInspectBooking(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectBooking]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    const res = await adminLogin(loginEmail, loginPassword);
    setLoginSubmitting(false);

    if (!res.ok) {
      setLoginError(res.error || 'Invalid credentials.');
      return;
    }

    setAuthenticated(true);
    setAdminEmail(res.email || loginEmail);
    setLoginPassword('');
    loadAllOperations();
  };

  const handleLogout = async () => {
    await adminLogout();
    setAuthenticated(false);
    setAdminEmail('');
    setBookings([]);
    setFoodOrders([]);
    setInquiries([]);
  };

  const handleFoodOrderUpdate = async (ref, patch) => {
    setActionError('');
    setBusyRef(ref);
    const res = await updateAdminFoodOrder(ref, patch);
    setBusyRef('');

    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (!res.ok || !res.order) {
      setActionError(res.error || 'Could not update kitchen order status.');
      return;
    }

    setFoodOrders((prev) => prev.map((ord) => (ord.ref === ref ? res.order : ord)));
  };

  const handleStatusUpdate = async (ref, action) => {
    setActionError('');
    setBusyRef(ref);
    const res = await updateAdminBookingStatus(ref, action);
    setBusyRef('');

    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (!res.ok || !res.booking) {
      setActionError(res.error || 'Could not update booking status.');
      return;
    }

    setBookings((prev) => prev.map((b) => (b.ref === ref ? res.booking : b)));
  };

  const handleInquiryStatus = async (ticketId, nextStatus) => {
    setActionError('');
    setBusyRef(ticketId);
    const res = await updateAdminInquiryStatus(ticketId, nextStatus);
    setBusyRef('');

    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (!res.ok || !res.inquiry) {
      setActionError(res.error || 'Could not update inquiry status.');
      return;
    }

    setInquiries((prev) => prev.map((inq) => (inq.ticket_id === ticketId ? res.inquiry : inq)));
  };

  const stats = useMemo(() => {
    const totalBookings = bookings.length;
    const serviceCollected = bookings.reduce((sum, b) => {
      if (b.status === 'Paid' || b.status === 'Deposit Paid') {
        return sum + (Number(b.amountPaid) || 0);
      }
      return sum;
    }, 0);
    const foodCollected = foodOrders.reduce((sum, o) => {
      if (o.orderStatus !== 'Cancelled' && o.paymentStatus === 'Paid') {
        return sum + (Number(o.totalAmount) || 0);
      }
      return sum;
    }, 0);
    const grandTotalCollected = serviceCollected + foodCollected;

    const serviceOutstanding = bookings.reduce((sum, b) => {
      if (b.status === 'Cancelled' || b.status === 'Paid') return sum;
      return sum + (Number(b.remainingBalance) || 0);
    }, 0);
    const foodPendingRevenue = foodOrders.reduce((sum, o) => {
      if (o.orderStatus === 'Cancelled' || o.paymentStatus === 'Paid') return sum;
      return sum + (Number(o.totalAmount) || 0);
    }, 0);
    const totalOutstanding = serviceOutstanding + foodPendingRevenue;

    const pendingVerifyCount = bookings.filter(
      (b) => b.status === 'Pending Verification'
    ).length;
    const activeKitchenOrders = foodOrders.filter(
      (o) => !['Delivered', 'Cancelled'].includes(o.orderStatus)
    ).length;
    const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;

    const statusCounts = {
      All: totalBookings,
      Paid: bookings.filter((b) => b.status === 'Paid').length,
      'Deposit Paid': bookings.filter((b) => b.status === 'Deposit Paid').length,
      'Pending Verification': pendingVerifyCount,
      'Quote Requested': bookings.filter((b) => b.status === 'Quote Requested').length,
    };

    return {
      totalBookings,
      serviceCollected,
      foodCollected,
      grandTotalCollected,
      totalOutstanding,
      pendingVerifyCount,
      activeKitchenOrders,
      newInquiriesCount,
      statusCounts,
    };
  }, [bookings, foodOrders, inquiries]);

  const activeCollection =
    activeTab === 'collections'
      ? 'collections'
      : activeTab === 'menu' || activeTab === 'orders'
        ? 'foods'
        : 'services';

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.ref.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        (b.venue || '').toLowerCase().includes(q) ||
        (b.services || []).some((s) => s.name.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [bookings, statusFilter, search]);

  // Chronological upcoming events schedule with automatic same-day clash detection
  const upcomingSchedule = useMemo(() => {
    const upcoming = bookings
      .filter((b) => b.eventDate && b.eventDate >= todayIso && b.status !== 'Cancelled')
      .sort((a, b) => String(a.eventDate).localeCompare(String(b.eventDate)));

    const grouped = new Map();
    upcoming.forEach((b) => {
      const list = grouped.get(b.eventDate) || [];
      list.push(b);
      grouped.set(b.eventDate, list);
    });
    return Array.from(grouped.entries());
  }, [bookings, todayIso]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center gap-4 px-4 text-white">
        <BrandLogo compact />
        <div className="inline-flex items-center gap-2.5 text-sm text-[#F3DA82]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  // Server-Enforced Admin Sign-In Gate (Standalone Private Portal)
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] py-10 px-4 text-white flex flex-col items-center justify-center">
        <div className="mb-6 flex flex-col items-center gap-2">
          <BrandLogo />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F3DA82]">
            <Shield className="h-3 w-3" />
            <span>Private Executive Studio</span>
          </span>
        </div>

        <div className="w-full max-w-md rounded-3xl border border-[#D4AF37]/35 bg-[#141210] p-6 sm:p-8 shadow-2xl">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#F3DA82]">
              <Lock className="h-5 w-5" />
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              Restricted Operations &amp; CMS
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white">Admin Sign In</h1>
            <p className="mt-1 text-xs text-white/60">
              Authorized Dynamite Signature hospitality staff only.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-3.5 text-xs text-rose-100"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#C8102E] mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
              >
                Staff Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                placeholder="chef-danielevans@hotmail.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter admin password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginSubmitting}
              className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full py-3 text-sm disabled:opacity-60"
            >
              {loginSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Shield className="h-4 w-4" />
              )}
              <span>{loginSubmitting ? 'Signing In...' : 'Sign In to Admin Portal'}</span>
            </button>
          </form>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/45 hover:text-[#F3DA82] transition"
        >
          <span>Open Live Customer Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] pb-24 sm:pb-16 text-white">
      {/* Standalone Private Executive Portal Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/25 bg-[#0B0A09]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo compact />
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3DA82]">
              <Shield className="h-3 w-3" />
              <span>Admin Studio</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141210] px-3 py-1.5 text-xs font-medium text-white/75 hover:border-[#D4AF37]/60 hover:text-[#F3DA82] transition"
            >
              <span className="hidden sm:inline">Live Website</span>
              <span className="sm:hidden">Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={loadAllOperations}
              disabled={dataLoading}
              aria-label="Refresh operations data"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141210] px-3 py-1.5 text-xs font-medium text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C8102E]/45 bg-[#C8102E]/15 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-[#C8102E] hover:text-white transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-white/10 pb-5 sm:pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-[10px] sm:text-[11px] font-semibold tracking-widest text-[#F3DA82] uppercase">
              <Shield className="h-3 w-3" />
              <span>Signed In &bull; {adminEmail}</span>
            </div>

            <h1 className="mt-2.5 sm:mt-2 text-2xl sm:text-3xl font-semibold text-white leading-tight">
              Hospitality Operations &amp; Catalog Studio
            </h1>
            <p className="mt-1 text-xs text-white/60">
              Manage bookings, kitchen orders, live food &amp; service prices, dish photos,
              inquiries, and event schedules.
            </p>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#C8102E]/60 bg-[#C8102E]/15 p-3.5 text-xs text-rose-100"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#C8102E] mt-0.5" />
            <span>{actionError}</span>
          </div>
        )}

        {/* 3 Separate Executive Collections Selector */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* COLLECTION 1: SERVICES */}
          <button
            type="button"
            onClick={() =>
              setActiveTab(activeCollection === 'services' ? activeTab : 'services')
            }
            className={`text-left rounded-2xl border p-4 transition-all ${
              activeCollection === 'services'
                ? 'border-[#D4AF37] bg-gradient-to-br from-[#211B11] via-[#171410] to-[#12100D] shadow-[0_0_24px_rgba(212,175,55,0.2)]'
                : 'border-white/10 bg-[#141210] hover:border-[#D4AF37]/45'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/12 text-[#F3DA82]">
                <Briefcase className="h-4 w-4" />
              </span>
              <span className="rounded-full border border-[#D4AF37]/30 bg-[#0A0A0A] px-2.5 py-0.5 text-[10px] font-semibold text-[#F3DA82]">
                {services.length} Services &bull; {stats.totalBookings} Bookings
              </span>
            </div>
            <h2 className="mt-3 text-base font-semibold text-white">Services Collection</h2>
            <p className="mt-0.5 text-xs text-white/60">
              Edit service prices &amp; photos, manage event bookings, schedule &amp; inquiries.
            </p>
            <p className="mt-2.5 text-xs font-bold tabular-nums text-[#F3DA82]">
              Collected: {formatKES(stats.serviceCollected)}
            </p>
          </button>

          {/* COLLECTION 2: FOODS BEING SOLD */}
          <button
            type="button"
            onClick={() => setActiveTab(activeCollection === 'foods' ? activeTab : 'menu')}
            className={`text-left rounded-2xl border p-4 transition-all ${
              activeCollection === 'foods'
                ? 'border-sky-400/75 bg-gradient-to-br from-[#111A22] via-[#131518] to-[#11100E] shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                : 'border-white/10 bg-[#141210] hover:border-sky-400/45'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/12 text-sky-300">
                <UtensilsCrossed className="h-4 w-4" />
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  stats.activeKitchenOrders > 0
                    ? 'bg-[#C8102E] text-white'
                    : 'border border-sky-400/30 bg-[#0A0A0A] text-sky-200'
                }`}
              >
                {menuItems.length} Dishes &bull; {stats.activeKitchenOrders} Active Orders
              </span>
            </div>
            <h2 className="mt-3 text-base font-semibold text-white">Foods Being Sold</h2>
            <p className="mt-0.5 text-xs text-white/60">
              Edit meal prices, upload dish photos, add meals &amp; manage live kitchen orders.
            </p>
            <p className="mt-2.5 text-xs font-bold tabular-nums text-sky-200">
              Collected: {formatKES(stats.foodCollected)}
            </p>
          </button>

          {/* COLLECTION 3: EVERYTHING THE COMPANY COLLECTS */}
          <button
            type="button"
            onClick={() => setActiveTab('collections')}
            className={`text-left rounded-2xl border p-4 transition-all ${
              activeCollection === 'collections'
                ? 'border-emerald-400/75 bg-gradient-to-br from-[#0F1F18] via-[#121714] to-[#11100E] shadow-[0_0_24px_rgba(52,211,153,0.18)]'
                : 'border-white/10 bg-[#141210] hover:border-emerald-400/45'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/12 text-emerald-300">
                <Wallet className="h-4 w-4" />
              </span>
              <span className="rounded-full border border-emerald-400/35 bg-[#0A0A0A] px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                All Revenue
              </span>
            </div>
            <h2 className="mt-3 text-base font-semibold text-white">Company Collections</h2>
            <p className="mt-0.5 text-xs text-white/60">
              Everything the company collects across Services &amp; Food Sales + balances &amp; CSV.
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-bold text-emerald-300">
                Total: {formatKES(stats.grandTotalCollected)}
              </span>
              {stats.totalOutstanding > 0 && (
                <span className="text-[11px] text-rose-300">
                  Bal: {formatKES(stats.totalOutstanding)}
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Contextual Sub-Navigation Inside Services Collection */}
        {activeCollection === 'services' && (
          <div className="mt-4 flex overflow-x-auto no-scrollbar gap-2 border-b border-white/10 pb-3">
            {[
              {
                id: 'services',
                label: 'Service Prices & Photos',
                count: services.length,
                icon: SlidersHorizontal,
              },
              {
                id: 'bookings',
                label: 'Service Bookings',
                count: bookings.length,
                badgeHighlight: stats.pendingVerifyCount > 0,
                icon: FileText,
              },
              {
                id: 'schedule',
                label: 'Upcoming Events',
                count: upcomingSchedule.length,
                icon: CalendarDays,
              },
              {
                id: 'inquiries',
                label: 'Client Inquiries',
                count: stats.newInquiriesCount,
                badgeHighlight: stats.newInquiriesCount > 0,
                icon: Inbox,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-gold-gradient text-[#0A0A0A]'
                      : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-black/15 text-[#0A0A0A]'
                        : tab.badgeHighlight
                          ? 'bg-[#C8102E] text-white'
                          : 'bg-white/10 text-white/70'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Contextual Sub-Navigation Inside Foods Being Sold Collection */}
        {activeCollection === 'foods' && (
          <div className="mt-4 flex overflow-x-auto no-scrollbar gap-2 border-b border-white/10 pb-3">
            {[
              {
                id: 'menu',
                label: 'Food Menu, Prices & Photos',
                count: menuItems.length,
                icon: SlidersHorizontal,
              },
              {
                id: 'orders',
                label: 'Live Kitchen Orders',
                count: stats.activeKitchenOrders,
                badgeHighlight: stats.activeKitchenOrders > 0,
                icon: UtensilsCrossed,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-gold-gradient text-[#0A0A0A]'
                      : 'border border-white/15 bg-[#141210] text-white/75 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-black/15 text-[#0A0A0A]'
                        : tab.badgeHighlight
                          ? 'bg-[#C8102E] text-white'
                          : 'bg-white/10 text-white/70'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* ===================================================================
            COLLECTION 3: EVERYTHING THE COMPANY COLLECTS (UNIFIED REVENUE HUB)
           =================================================================== */}
        {activeTab === 'collections' && (
          <AdminCollectionsHub
            bookings={bookings}
            foodOrders={foodOrders}
            busyRef={busyRef}
            onInspectBooking={setInspectBooking}
            onMarkBookingPaid={(ref) => handleStatusUpdate(ref, 'mark_paid')}
            onMarkFoodOrderPaid={(ref) => handleFoodOrderUpdate(ref, { paymentStatus: 'Paid' })}
          />
        )}

        {/* ===================================================================
            TAB 1: BOOKINGS & PAYMENTS LEDGER
           =================================================================== */}
        {activeTab === 'bookings' && (
          <>
            <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex overflow-x-auto no-scrollbar -mx-4 px-4 gap-2 lg:mx-0 lg:px-0 lg:flex-wrap">
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`shrink-0 rounded-full px-3.5 py-2 lg:py-1.5 text-xs font-medium transition ${
                      statusFilter === status
                        ? 'bg-gold-gradient text-[#0A0A0A] font-semibold'
                        : 'border border-white/15 bg-[#141210] text-white/70 hover:border-[#D4AF37]/50 hover:text-white'
                    }`}
                  >
                    <span>{status}</span>
                    <span className="hidden lg:inline ml-1 text-[10px] opacity-70">
                      ({stats.statusCounts[status] ?? 0})
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <input
                  id="admin-booking-search"
                  type="text"
                  aria-label="Search bookings by reference, client, venue, or service"
                  placeholder="Search ref, client, venue, service..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-full border border-white/15 bg-[#141210] py-2.5 lg:py-2 pl-9 pr-4 text-xs text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            {/* MOBILE TOUCH-FIRST BOOKING CARDS */}
            <div className="mt-5 lg:hidden space-y-3">
              {filteredBookings.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#141210] py-10 px-4 text-center text-xs text-white/50">
                  {dataLoading
                    ? 'Loading live bookings...'
                    : 'No bookings match the current search or status filter.'}
                </div>
              ) : (
                filteredBookings.map((booking) => (
                  <article
                    key={booking.ref}
                    className="rounded-2xl border border-white/10 bg-[#141210] p-4 shadow-xl space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#F3DA82]">
                        {booking.ref}
                      </span>
                      <StatusBadge status={booking.status} size="sm" />
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-white leading-snug">
                        {booking.clientName}
                      </h2>
                      <p className="text-xs text-white/55">{booking.phone}</p>
                      <p className="mt-1.5 text-xs font-medium text-white/85">
                        {(booking.services || []).map((s) => s.name).join(', ')}
                      </p>
                      {booking.eventOccasion && (
                        <p className="mt-0.5 text-[11px] text-[#F3DA82]">
                          Occasion: {booking.eventOccasion}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/55">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-[#D4AF37]" />
                          {booking.eventDate} &bull; {booking.guests} guests
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#C8102E]" />
                          {booking.venue}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#0A0A0A] p-2.5 text-center">
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-white/45">Total</p>
                        <p className="mt-0.5 text-xs font-bold text-white">
                          {formatKES(booking.totalAmount)}
                        </p>
                      </div>
                      <div className="border-x border-white/10 px-1">
                        <p className="text-[9px] uppercase tracking-wider text-white/45">Paid</p>
                        <p className="mt-0.5 text-xs font-bold text-emerald-300">
                          {formatKES(booking.amountPaid)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] uppercase tracking-wider text-white/45">Balance</p>
                        <p
                          className={`mt-0.5 text-xs font-bold ${
                            booking.remainingBalance > 0 ? 'text-rose-300' : 'text-emerald-300'
                          }`}
                        >
                          {formatKES(booking.remainingBalance)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => setInspectBooking(booking)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#0A0A0A] px-3 py-2 text-xs font-medium text-white/85 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Receipt / PDF</span>
                      </button>

                      {booking.status === 'Pending Verification' &&
                        booking.paymentPlan === 'half' && (
                          <button
                            type="button"
                            disabled={busyRef === booking.ref}
                            onClick={() => handleStatusUpdate(booking.ref, 'verify_deposit')}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-2 text-xs font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition disabled:opacity-50"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Verify 50%</span>
                          </button>
                        )}

                      {booking.status !== 'Paid' && (
                        <button
                          type="button"
                          disabled={busyRef === booking.ref}
                          onClick={() => handleStatusUpdate(booking.ref, 'mark_paid')}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-black transition disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Mark Paid</span>
                        </button>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>

            {/* DESKTOP COMPACT 6-COLUMN TABLE */}
            <div className="hidden lg:block mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#141210] shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0F0E0C] text-[10px] uppercase tracking-wider text-white/50">
                      <th className="py-3 px-4">Ref &amp; Client</th>
                      <th className="py-3 px-3.5">Service(s) &amp; Event</th>
                      <th className="py-3 px-3.5">Payment Channel</th>
                      <th className="py-3 px-3.5 text-right">Total / Balance</th>
                      <th className="py-3 px-3.5">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-xs text-white/50">
                          {dataLoading
                            ? 'Loading live bookings...'
                            : 'No bookings match the current search or status filter.'}
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => (
                        <tr key={booking.ref} className="transition hover:bg-white/[0.025]">
                          <td className="py-3 px-4 align-top">
                            <p className="font-mono text-[11px] font-bold text-[#F3DA82]">
                              {booking.ref}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-white">
                              {booking.clientName}
                            </p>
                            <p className="text-[11px] text-white/50">{booking.phone}</p>
                          </td>

                          <td className="py-3 px-3.5 align-top max-w-[260px]">
                            <p className="text-xs font-medium text-white/90 leading-snug">
                              {(booking.services || []).map((s) => s.name).join(', ')}
                            </p>
                            {booking.eventOccasion && (
                              <p className="mt-0.5 text-[11px] text-[#F3DA82]">
                                Occasion: {booking.eventOccasion}
                              </p>
                            )}
                            <p className="mt-0.5 text-[11px] text-white/55">
                              {booking.eventDate} &bull; {booking.guests} guests &bull;{' '}
                              {booking.venue}
                            </p>
                          </td>

                          <td className="py-3 px-3.5 align-top">
                            <p className="text-xs font-medium text-white">
                              {booking.paymentMethod}
                            </p>
                            {booking.transactionRef && (
                              <p className="mt-0.5 font-mono text-[11px] text-[#D4AF37]">
                                Code: {booking.transactionRef}
                              </p>
                            )}
                            {booking.proofFileName && (
                              <a
                                href={`/api/admin/proof?ref=${encodeURIComponent(booking.ref)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="block text-[11px] text-emerald-300 underline hover:text-emerald-200 truncate max-w-[160px]"
                              >
                                View Proof: {booking.proofFileName}
                              </a>
                            )}
                          </td>

                          <td className="py-3 px-3.5 align-top text-right whitespace-nowrap tabular-nums">
                            <p className="font-semibold text-white">
                              {formatKES(booking.totalAmount)}
                            </p>
                            <p className="text-[11px] text-emerald-300">
                              Paid: {formatKES(booking.amountPaid)}
                            </p>
                            {booking.remainingBalance > 0 && (
                              <p className="text-[11px] text-rose-300">
                                Bal: {formatKES(booking.remainingBalance)}
                                <span className="block text-[10px] text-white/40">
                                  Due {getBalanceDueDate(booking.eventDate)}
                                </span>
                              </p>
                            )}
                          </td>

                          <td className="py-3 px-3.5 align-top whitespace-nowrap">
                            <StatusBadge status={booking.status} size="sm" />
                          </td>

                          <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setInspectBooking(booking)}
                                title="View printable receipt or proforma invoice"
                                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                              >
                                <Eye className="h-3 w-3" />
                                <span>Receipt</span>
                              </button>

                              {booking.status === 'Pending Verification' &&
                                booking.paymentPlan === 'half' && (
                                  <button
                                    type="button"
                                    disabled={busyRef === booking.ref}
                                    onClick={() =>
                                      handleStatusUpdate(booking.ref, 'verify_deposit')
                                    }
                                    className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition disabled:opacity-50"
                                  >
                                    <ShieldCheck className="h-3 w-3" />
                                    <span>Verify 50%</span>
                                  </button>
                                )}

                              {booking.status !== 'Paid' && (
                                <button
                                  type="button"
                                  disabled={busyRef === booking.ref}
                                  onClick={() => handleStatusUpdate(booking.ref, 'mark_paid')}
                                  className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-black transition disabled:opacity-50"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>Mark Paid</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ===================================================================
            TAB 2: CONTACT INQUIRIES INBOX
           =================================================================== */}
        {activeTab === 'inquiries' && (
          <div className="mt-5 space-y-3">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141210] py-12 px-4 text-center text-xs text-white/55">
                {dataLoading ? 'Loading contact inquiries...' : 'No contact inquiries received yet.'}
              </div>
            ) : (
              inquiries.map((inq) => (
                <article
                  key={inq.ticket_id}
                  className="rounded-2xl border border-white/10 bg-[#141210] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#F3DA82]">
                          {inq.ticket_id}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            inq.status === 'New'
                              ? 'bg-[#C8102E]/25 border border-[#C8102E]/50 text-rose-200'
                              : inq.status === 'Replied'
                                ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F3DA82]'
                                : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                          }`}
                        >
                          {inq.status}
                        </span>
                        <span className="text-[11px] text-white/50">
                          {new Date(inq.created_at).toLocaleDateString('en-KE', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <h2 className="mt-1 text-base font-semibold text-white">{inq.name}</h2>
                      <p className="text-xs text-white/60">
                        {inq.topic} &bull; {inq.phone} &bull; {inq.email}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {['New', 'Replied', 'Closed'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={busyRef === inq.ticket_id || inq.status === st}
                          onClick={() => handleInquiryStatus(inq.ticket_id, st)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                            inq.status === st
                              ? 'bg-[#D4AF37] text-[#0A0A0A] font-semibold'
                              : 'border border-white/15 bg-[#0A0A0A] text-white/70 hover:border-[#D4AF37]/50'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed whitespace-pre-wrap">
                    {inq.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: [${inq.ticket_id}] ${inq.topic} — Dynamite Signature Catering`)}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A] px-3.5 py-1.5 text-xs text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Reply by Email</span>
                    </a>
                    <a
                      href={getWhatsAppUrl(
                        `Hello ${inq.name}, this is Chef Daniel Evans' hospitality desk following up on your inquiry (${inq.ticket_id} — ${inq.topic}).`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/20 border border-[#25D366]/45 px-3.5 py-1.5 text-xs font-medium text-[#25D366] hover:bg-[#25D366] hover:text-black transition"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp Reply</span>
                    </a>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 3: UPCOMING EVENTS SCHEDULE (WITH SAME-DAY CLASH DETECTION)
           =================================================================== */}
        {activeTab === 'schedule' && (
          <div className="mt-5 space-y-4">
            {upcomingSchedule.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#141210] py-12 px-4 text-center text-xs text-white/55">
                No upcoming scheduled events found yet.
              </div>
            ) : (
              upcomingSchedule.map(([dateIso, dayEvents]) => {
                const hasClash = dayEvents.length > 1;
                const totalGuestsDay = dayEvents.reduce((s, e) => s + (Number(e.guests) || 0), 0);
                return (
                  <div
                    key={dateIso}
                    className={`rounded-2xl border p-4 sm:p-5 ${
                      hasClash
                        ? 'border-[#C8102E]/55 bg-gradient-to-br from-[#1C1012] to-[#141210]'
                        : 'border-white/10 bg-[#141210]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 text-[#D4AF37]" />
                        <h2 className="text-base font-semibold text-white">{dateIso}</h2>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-white/75">
                          {dayEvents.length} {dayEvents.length === 1 ? 'Event' : 'Events'} &bull;{' '}
                          {totalGuestsDay} Total Guests
                        </span>
                      </div>

                      {hasClash && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8102E]/25 border border-[#C8102E]/55 px-3 py-1 text-[11px] font-semibold text-rose-200">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Multiple Events Same Day — Check Brigade Allocation</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {dayEvents.map((ev) => (
                        <div
                          key={ev.ref}
                          className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3.5 flex flex-col justify-between gap-2.5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-bold text-[#F3DA82]">
                                {ev.ref} &bull; {ev.eventTime}
                              </span>
                              <StatusBadge status={ev.status} size="sm" />
                            </div>
                            <p className="mt-1 text-sm font-semibold text-white">{ev.clientName}</p>
                            <p className="text-xs text-white/75">
                              {(ev.services || []).map((s) => s.name).join(', ')}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-white/55">
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3 w-3 text-[#D4AF37]" />
                                {ev.guests} guests
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-[#C8102E]" />
                                {ev.venue}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-xs">
                            <span className="text-white/60">
                              Total: <strong className="text-white">{formatKES(ev.totalAmount)}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => setInspectBooking(ev)}
                              className="text-[#F3DA82] hover:underline font-medium"
                            >
                              Open Receipt / PDF &rarr;
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 4: LIVE RESTAURANT KITCHEN ORDERS (DSO)
           =================================================================== */}
        {activeTab === 'orders' && (
          <div className="mt-5 space-y-3.5">
            {foodOrders.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#141210] p-10 text-center">
                <UtensilsCrossed className="mx-auto h-8 w-8 text-[#D4AF37]" />
                <p className="mt-3 text-base font-semibold text-white">No Kitchen Orders Yet</p>
                <p className="mt-1 text-xs text-white/60">
                  Incoming restaurant delivery &amp; pickup orders from /order will appear here live.
                </p>
              </div>
            ) : (
              foodOrders.map((order) => {
                const isBusy = busyRef === order.ref;
                const isPickup = order.fulfillmentType === 'pickup';
                const nextDispatchStatus = isPickup ? 'Ready for Pickup' : 'Out for Delivery';
                const isClosed = ['Delivered', 'Cancelled'].includes(order.orderStatus);

                return (
                  <div
                    key={order.ref}
                    className="rounded-2xl border border-white/10 bg-[#141210] p-4 sm:p-5 space-y-3.5 hover:border-[#D4AF37]/35 transition"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#F3DA82]">
                            {order.ref}
                          </span>
                          <StatusBadge status={order.orderStatus} size="sm" />
                          <StatusBadge status={order.paymentStatus} size="sm" />
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-white">
                          {order.customerName}{' '}
                          <span className="font-normal text-xs text-white/60">
                            &bull; {order.phone}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-white/65">
                          <span className="text-[#D4AF37]">
                            {isPickup ? 'Self Pickup' : `Delivery (${order.deliveryZone})`}
                          </span>
                          {!isPickup && order.deliveryAddress ? ` — ${order.deliveryAddress}` : ''}
                        </p>
                        {order.deliveryNotes && (
                          <p className="mt-0.5 text-[11px] italic text-white/55">
                            Note: {order.deliveryNotes}
                          </p>
                        )}
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="text-base sm:text-lg font-bold text-[#F3DA82] tabular-nums">
                          {formatKES(order.totalAmount)}
                        </p>
                        <p className="text-[11px] text-white/60">
                          {order.paymentMethod}
                          {order.transactionRef ? ` (${order.transactionRef})` : ''}
                        </p>
                        {order.createdAt && (
                          <p className="text-[10px] text-white/45 mt-0.5">
                            {new Date(order.createdAt).toLocaleString('en-KE', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Dish Items */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(order.items || []).map((item, idx) => (
                        <div
                          key={`${order.ref}-${item.itemId || idx}-${idx}`}
                          className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-white">
                              <strong className="text-[#F3DA82]">{item.quantity}x</strong>{' '}
                              {item.name}
                            </span>
                            <span className="font-semibold text-white/80 tabular-nums shrink-0">
                              {formatKES(item.lineTotal)}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-white/55">
                            {item.spiceLevel && <span>[{item.spiceLevel}]</span>}
                            {(item.addons || []).map((a) => (
                              <span key={a.id || a.name} className="text-[#D4AF37]">
                                + {a.name}
                              </span>
                            ))}
                            {item.notes && <span className="italic">&ldquo;{item.notes}&rdquo;</span>}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Kitchen Progression Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {!isClosed && order.orderStatus === 'Received' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleFoodOrderUpdate(order.ref, { orderStatus: 'Preparing' })
                            }
                            className="btn-gold inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs disabled:opacity-50"
                          >
                            <ChefHat className="h-3.5 w-3.5" />
                            <span>Start Preparing</span>
                          </button>
                        )}

                        {!isClosed &&
                          ['Received', 'Preparing'].includes(order.orderStatus) && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleFoodOrderUpdate(order.ref, {
                                  orderStatus: nextDispatchStatus,
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-[#0A0A0A] transition disabled:opacity-50"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              <span>{nextDispatchStatus}</span>
                            </button>
                          )}

                        {!isClosed && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleFoodOrderUpdate(order.ref, {
                                orderStatus: 'Delivered',
                                paymentStatus: 'Paid',
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-[#0A0A0A] transition disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Mark Delivered &amp; Paid</span>
                          </button>
                        )}

                        {order.paymentStatus !== 'Paid' && !isClosed && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleFoodOrderUpdate(order.ref, { paymentStatus: 'Paid' })
                            }
                            className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition disabled:opacity-50"
                          >
                            Verify Paid
                          </button>
                        )}

                        {!isClosed && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleFoodOrderUpdate(order.ref, { orderStatus: 'Cancelled' })
                            }
                            className="rounded-full border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-500 hover:text-white transition disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${String(order.phone || '').replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0A] px-3 py-1.5 text-xs text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                        >
                          <Phone className="h-3 w-3" />
                          <span>Call</span>
                        </a>
                        <a
                          href={getWhatsAppUrl(
                            `Hello ${order.customerName}! Update on your Dynamite Signature food order ${order.ref}: Status is now ${order.orderStatus}.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 border border-[#25D366]/45 px-3 py-1.5 text-xs font-medium text-[#25D366] hover:bg-[#25D366] hover:text-[#0A0A0A] transition"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ===================================================================
            TAB 5: LIVE FOOD MENU & DISH IMAGES CMS
           =================================================================== */}
        {activeTab === 'menu' && (
          <div className="mt-5">
            <AdminCatalogEditor
              key="menu"
              mode="menu"
              items={menuItems}
              onItemsUpdated={setMenuItems}
              onUnauthorized={() => setAuthenticated(false)}
            />
          </div>
        )}

        {/* ===================================================================
            TAB 6: LIVE CATERING SERVICES & PRICING CMS
           =================================================================== */}
        {activeTab === 'services' && (
          <div className="mt-5">
            <AdminCatalogEditor
              key="services"
              mode="services"
              items={services}
              onItemsUpdated={setServices}
              onUnauthorized={() => setAuthenticated(false)}
            />
          </div>
        )}
      </div>

      {/* Receipt / Proforma Preview Modal inside Admin */}
      {inspectBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Receipt preview for ${inspectBooking.ref}`}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/88 backdrop-blur-md p-3 sm:p-6"
          onClick={() => setInspectBooking(null)}
        >
          <div className="mx-auto max-w-6xl relative" onClick={(e) => e.stopPropagation()}>
            <div className="no-print mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectBooking(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#141210] px-4 py-2 text-xs font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition"
              >
                <X className="h-4 w-4" />
                <span>Close Preview</span>
              </button>
            </div>
            <ReceiptView booking={inspectBooking} />
          </div>
        </div>
      )}
    </div>
  );
}
