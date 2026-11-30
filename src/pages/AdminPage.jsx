import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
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

    return { totalBookings, collectedRevenue, outstandingBalance, pendingVerifyCount };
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
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-24 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-[#F3DA82] uppercase">
              <Shield className="h-3.5 w-3.5" />
              <span>Mock Admin Portal &bull; Live Local Sync</span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-semibold text-white">
              Bookings &amp; Payment Operations
            </h1>
            <p className="mt-1.5 text-sm text-white/60">
              Every reservation created in Booking / Checkout appears here instantly. Verify M-Pesa
              Till codes, review uploaded bank proofs, and mark balances as Paid.
            </p>
          </div>

          <button
            type="button"
            onClick={resetDemoBookings}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141210] px-4 py-2.5 text-xs font-medium text-white/75 hover:border-[#D4AF37] hover:text-[#F3DA82] transition self-start"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-2xl border border-white/10 bg-[#141210] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-white/50">
              <span>Total Bookings</span>
              <FileText className="h-4 w-4 text-[#D4AF37]" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{stats.totalBookings}</p>
            <p className="mt-1 text-xs text-white/45">Active events &amp; advisory requests</p>
          </div>

          <div className="rounded-2xl border border-emerald-500/25 bg-[#141210] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-white/50">
              <span>Verified Collected</span>
              <Wallet className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-bold text-emerald-300">
              {formatKES(stats.collectedRevenue)}
            </p>
            <p className="mt-1 text-xs text-white/45">Paid &amp; Deposit Paid bookings</p>
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#141210] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-white/50">
              <span>Outstanding Balances</span>
              <Clock className="h-4 w-4 text-[#D4AF37]" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-bold text-[#F3DA82]">
              {formatKES(stats.outstandingBalance)}
            </p>
            <p className="mt-1 text-xs text-white/45">Due 3 days prior to events</p>
          </div>

          <div className="rounded-2xl border border-[#C8102E]/40 bg-[#141210] p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-white/50">
              <span>Pending Verification</span>
              <ShieldCheck className="h-4 w-4 text-[#C8102E]" />
            </div>
            <p className="mt-3 text-3xl font-bold text-rose-200">{stats.pendingVerifyCount}</p>
            <p className="mt-1 text-xs text-white/45">M-Pesa Till / Bank Proof reviews</p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  statusFilter === status
                    ? 'bg-gold-gradient text-[#0A0A0A] font-semibold'
                    : 'border border-white/15 bg-[#141210] text-white/70 hover:border-[#D4AF37]/50 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search ref, client, venue, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-white/15 bg-[#141210] py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        {/* Bookings Table */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[#141210] shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-[#0F0E0C] text-[11px] uppercase tracking-wider text-white/50">
                  <th className="py-4 px-5">Ref &amp; Client</th>
                  <th className="py-4 px-4">Service(s) &amp; Event</th>
                  <th className="py-4 px-4">Payment Channel</th>
                  <th className="py-4 px-4 text-right">Total / Balance</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-white/50">
                      No bookings match the current search or status filter.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking) => (
                    <tr
                      key={booking.ref}
                      className="transition hover:bg-white/[0.025]"
                    >
                      <td className="py-4 px-5 align-top">
                        <p className="font-mono text-xs font-bold text-[#F3DA82]">{booking.ref}</p>
                        <p className="mt-0.5 font-medium text-white">{booking.clientName}</p>
                        <p className="text-xs text-white/50">{booking.phone}</p>
                      </td>

                      <td className="py-4 px-4 align-top max-w-xs">
                        <p className="text-xs font-medium text-white/90">
                          {booking.services.map((s) => s.name).join(', ')}
                        </p>
                        <p className="mt-1 text-xs text-white/55">
                          {booking.eventDate} &bull; {booking.guests} guests &bull; {booking.venue}
                        </p>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <p className="text-xs font-medium text-white">{booking.paymentMethod}</p>
                        {booking.transactionRef && (
                          <p className="mt-0.5 font-mono text-[11px] text-[#D4AF37]">
                            Code: {booking.transactionRef}
                          </p>
                        )}
                        {booking.proofFileName && (
                          <p className="text-[11px] text-emerald-300 truncate max-w-[180px]">
                            Proof: {booking.proofFileName}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        <p className="font-semibold text-white">{formatKES(booking.totalAmount)}</p>
                        <p className="text-xs text-emerald-300">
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

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <StatusBadge status={booking.status} size="sm" />
                      </td>

                      <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectBooking(booking)}
                            title="View full receipt"
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Receipt</span>
                          </button>

                          {booking.status === 'Pending Verification' &&
                            booking.paymentPlan === 'half' && (
                              <button
                                type="button"
                                onClick={() => verifyDepositPaid(booking.ref)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1.5 text-xs font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition"
                              >
                                <ShieldCheck className="h-3.5 w-3.5" />
                                <span>Verify Deposit</span>
                              </button>
                            )}

                          {booking.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => markBookingAsPaid(booking.ref)}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-black transition"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Mark as Paid</span>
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

      {/* Receipt Preview Modal inside Admin */}
      {inspectBooking && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-8"
          onClick={() => setInspectBooking(null)}
        >
          <div
            className="mx-auto max-w-4xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="no-print mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectBooking(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#141210] px-4 py-2 text-xs font-semibold text-[#F3DA82] hover:bg-[#D4AF37] hover:text-black transition"
              >
                <X className="h-4 w-4" />
                <span>Close Receipt Preview</span>
              </button>
            </div>
            <ReceiptView booking={inspectBooking} />
          </div>
        </div>
      )}
    </div>
  );
}
