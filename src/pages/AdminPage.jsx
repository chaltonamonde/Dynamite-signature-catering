import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  MapPin,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { formatKES, getBalanceDueDate } from '../config/config';
import { useBooking } from '../context/bookingHelpers';
import StatusBadge from '../components/StatusBadge';
import ReceiptView from '../components/ReceiptView';

const STATUS_FILTERS = ['All', 'Paid', 'Deposit Paid', 'Pending Verification', 'Quote Requested'];

/**
 * MOCK ADMIN DASHBOARD
 * ----------------------------------------------------------------------------
 * TODO: Protect this route with real authentication (JWT / Supabase Auth / NextAuth)
 *       and replace localStorage reads/writes with REST/GraphQL endpoints:
 *       GET /api/admin/bookings
 *       PATCH /api/admin/bookings/:ref/status
 */
export default function AdminPage() {
  const { bookings, markBookingAsPaid, verifyDepositPaid, resetDemoBookings } = useBooking();

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [inspectBooking, setInspectBooking] = useState(null);

  const stats = useMemo(() => {
    const totalBookings = bookings.length;
    const collectedRevenue = bookings.reduce((sum, b) => {
      if (b.status === 'Paid' || b.status === 'Deposit Paid') {
        return sum + (Number(b.amountPaid) || 0);
      }
      return sum;
    }, 0);
    const outstandingBalance = bookings.reduce(
      (sum, b) => sum + (Number(b.remainingBalance) || 0),
      0
    );
    const pendingVerifyCount = bookings.filter(
      (b) => b.status === 'Pending Verification'
    ).length;

    const statusCounts = {
      All: totalBookings,
      Paid: bookings.filter((b) => b.status === 'Paid').length,
      'Deposit Paid': bookings.filter((b) => b.status === 'Deposit Paid').length,
      'Pending Verification': pendingVerifyCount,
      'Quote Requested': bookings.filter((b) => b.status === 'Quote Requested').length,
    };

    return {
      totalBookings,
      collectedRevenue,
      outstandingBalance,
      pendingVerifyCount,
      statusCounts,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      const matchesQuery =
        !q ||
        b.ref.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        (b.venue || '').toLowerCase().includes(q) ||
        b.services.some((s) => s.name.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [bookings, statusFilter, search]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-20 sm:pt-24 pb-24 sm:pb-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-white/10 pb-5 sm:pb-4 pt-4 sm:pt-0">
          <div>
            <div className="flex items-center justify-between gap-2 md:justify-start">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-[10px] sm:text-[11px] font-semibold tracking-widest text-[#F3DA82] uppercase">
                <Shield className="h-3 w-3" />
                <span>Admin Portal &bull; Live Sync</span>
              </div>

              <button
                type="button"
                onClick={resetDemoBookings}
                className="md:hidden inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141210] px-3 py-1 text-[11px] font-medium text-white/75 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            <h1 className="mt-2.5 sm:mt-2 text-2xl sm:text-3xl font-semibold text-white leading-tight">
              Bookings &amp; Payment Operations
            </h1>
            <p className="mt-1 text-xs text-white/60">
              Verify M-Pesa Till codes, review bank proofs, inspect receipts, and mark balances as
              Paid.
            </p>
          </div>

          <button
            type="button"
            onClick={resetDemoBookings}
            className="hidden md:inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141210] px-3.5 py-2 text-xs font-medium text-white/75 hover:border-[#D4AF37] hover:text-[#F3DA82] transition self-end"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>

        {/* 2x2 Compact Luxury KPI Grid on Mobile -> Sleek 4-Col Executive Tiles on Laptop */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          <div className="rounded-2xl border border-white/10 bg-[#141210] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-wider text-white/50">
              <span>Bookings</span>
              <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#D4AF37]" />
            </div>
            <p className="mt-2 text-xl sm:text-2xl font-bold tabular-nums text-white">
              {stats.totalBookings}
            </p>
            <p className="mt-0.5 text-[10px] sm:text-[11px] text-white/45">Active &amp; quotes</p>
          </div>

          <div className="rounded-2xl border border-emerald-500/25 bg-[#141210] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-wider text-white/50">
              <span>Collected</span>
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-base sm:text-xl lg:text-2xl font-bold tabular-nums text-emerald-300 leading-tight">
              {formatKES(stats.collectedRevenue)}
            </p>
            <p className="mt-0.5 text-[10px] sm:text-[11px] text-white/45">Verified revenue</p>
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#141210] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-wider text-white/50">
              <span>Balances</span>
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#D4AF37]" />
            </div>
            <p className="mt-2 text-base sm:text-xl lg:text-2xl font-bold tabular-nums text-[#F3DA82] leading-tight">
              {formatKES(stats.outstandingBalance)}
            </p>
            <p className="mt-0.5 text-[10px] sm:text-[11px] text-white/45">Due 3 days prior</p>
          </div>

          <div className="rounded-2xl border border-[#C8102E]/40 bg-[#141210] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-wider text-white/50">
              <span>Pending</span>
              <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#C8102E]" />
            </div>
            <p className="mt-2 text-xl sm:text-2xl font-bold tabular-nums text-rose-200">
              {stats.pendingVerifyCount}
            </p>
            <p className="mt-0.5 text-[10px] sm:text-[11px] text-white/45">Till / Bank review</p>
          </div>
        </div>

        {/* Search & Single-Line Scrollable Filter Controls */}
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
              type="text"
              placeholder="Search ref, client, venue, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-white/15 bg-[#141210] py-2.5 lg:py-2 pl-9 pr-4 text-xs text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        {/* MOBILE TOUCH-FIRST BOOKING CARDS (Zero Horizontal Scroll below lg:) */}
        <div className="mt-5 lg:hidden space-y-3">
          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#141210] py-10 px-4 text-center text-xs text-white/50">
              No bookings match the current search or status filter.
            </div>
          ) : (
            filteredBookings.map((booking) => (
              <article
                key={booking.ref}
                className="rounded-2xl border border-white/10 bg-[#141210] p-4 shadow-xl space-y-3"
              >
                {/* Header: Ref + Status */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#F3DA82]">{booking.ref}</span>
                  <StatusBadge status={booking.status} size="sm" />
                </div>

                {/* Client & Services */}
                <div>
                  <h2 className="text-base font-semibold text-white leading-snug">
                    {booking.clientName}
                  </h2>
                  <p className="text-xs text-white/55">{booking.phone}</p>
                  <p className="mt-1.5 text-xs font-medium text-white/85">
                    {booking.services.map((s) => s.name).join(', ')}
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

                {/* Financial 3-Column Mini-Strip */}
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

                {/* Payment Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60">
                  <span>
                    Via <strong className="text-white/90">{booking.paymentMethod}</strong>
                  </span>
                  {booking.transactionRef && (
                    <span className="font-mono text-[#D4AF37]">Ref: {booking.transactionRef}</span>
                  )}
                </div>

                {booking.proofFileName && (
                  <p className="text-[11px] text-emerald-300 break-all">
                    Proof attached: {booking.proofFileName}
                  </p>
                )}

                {/* Touch-Friendly Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setInspectBooking(booking)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#0A0A0A] px-3 py-2 text-xs font-medium text-white/85 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Receipt</span>
                  </button>

                  {booking.status === 'Pending Verification' &&
                    booking.paymentPlan === 'half' && (
                      <button
                        type="button"
                        onClick={() => verifyDepositPaid(booking.ref)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-2 text-xs font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>Verify 50%</span>
                      </button>
                    )}

                  {booking.status !== 'Paid' && (
                    <button
                      type="button"
                      onClick={() => markBookingAsPaid(booking.ref)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-black transition"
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

        {/* DESKTOP COMPACT 6-COLUMN TABLE (lg+, Zero Horizontal Scroll) */}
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
                      No bookings match the current search or status filter.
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
                          {booking.services.map((s) => s.name).join(', ')}
                        </p>
                        {booking.eventOccasion && (
                          <p className="mt-0.5 text-[11px] text-[#F3DA82]">
                            Occasion: {booking.eventOccasion}
                          </p>
                        )}
                        <p className="mt-0.5 text-[11px] text-white/55">
                          {booking.eventDate} &bull; {booking.guests} guests &bull; {booking.venue}
                        </p>
                      </td>

                      <td className="py-3 px-3.5 align-top">
                        <p className="text-xs font-medium text-white">{booking.paymentMethod}</p>
                        {booking.transactionRef && (
                          <p className="mt-0.5 font-mono text-[11px] text-[#D4AF37]">
                            Code: {booking.transactionRef}
                          </p>
                        )}
                        {booking.proofFileName && (
                          <p className="text-[11px] text-emerald-300 truncate max-w-[160px]">
                            Proof: {booking.proofFileName}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-3.5 align-top text-right whitespace-nowrap tabular-nums">
                        <p className="font-semibold text-white">{formatKES(booking.totalAmount)}</p>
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
                            title="View full receipt"
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Receipt</span>
                          </button>

                          {booking.status === 'Pending Verification' &&
                            booking.paymentPlan === 'half' && (
                              <button
                                type="button"
                                onClick={() => verifyDepositPaid(booking.ref)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition"
                              >
                                <ShieldCheck className="h-3 w-3" />
                                <span>Verify 50%</span>
                              </button>
                            )}

                          {booking.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => markBookingAsPaid(booking.ref)}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-black transition"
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
      </div>

      {/* Receipt Preview Modal inside Admin (Wide Layout for Side-by-Side Receipt + Templates) */}
      {inspectBooking && (
        <div
          role="dialog"
          aria-modal="true"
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
