import { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Eye,
  Search,
  TrendingUp,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { formatKES } from '../config/config';
import StatusBadge from './StatusBadge';

const SOURCE_FILTERS = [
  { id: 'all', label: 'All Collections' },
  { id: 'service', label: 'Services & Events' },
  { id: 'food', label: 'Foods Sold' },
  { id: 'collected', label: 'Verified Collected' },
  { id: 'pending', label: 'Pending / Balance Due' },
];

function classifyChannel(method = '') {
  const m = String(method || '').toLowerCase();
  if (m.includes('m-pesa') || m.includes('mpesa') || m.includes('stk') || m.includes('till')) {
    return 'M-Pesa';
  }
  if (m.includes('bank') || m.includes('eft') || m.includes('rtgs')) {
    return 'Bank Transfer';
  }
  if (m.includes('paypal') || m.includes('card')) {
    return 'PayPal / Card';
  }
  if (m.includes('delivery') || m.includes('pickup') || m.includes('cash')) {
    return 'Cash / On Delivery';
  }
  return 'Other / Quote';
}

function escapeCsv(val) {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AdminCollectionsHub({
  bookings = [],
  foodOrders = [],
  onInspectBooking,
  onMarkBookingPaid,
  onMarkFoodOrderPaid,
  busyRef = '',
}) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Unified chronological ledger of EVERY shilling across Services & Food Sales
  const { entries, summary, channelBreakdown } = useMemo(() => {
    const rows = [];

    bookings.forEach((b) => {
      if (b.status === 'Cancelled') return;
      const isCollected = b.status === 'Paid' || b.status === 'Deposit Paid';
      const collectedAmount = isCollected ? Number(b.amountPaid) || 0 : 0;
      const totalAmount = Number(b.totalAmount) || 0;
      const balanceDue =
        b.status === 'Paid'
          ? 0
          : Math.max(0, Number(b.remainingBalance) || totalAmount - collectedAmount);

      rows.push({
        id: `booking-${b.ref}`,
        ref: b.ref,
        source: 'service',
        sourceLabel: 'Catering Service',
        createdAt: b.createdAt || b.eventDate || '',
        customerName: b.clientName || 'Client',
        phone: b.phone || '',
        summaryText:
          (b.services || []).map((s) => s.name).join(', ') ||
          b.eventOccasion ||
          'Catering Booking',
        subDetail: `${b.eventDate || ''} • ${b.guests || 0} guests • ${b.venue || ''}`.replace(
          /^ • | • $/g,
          ''
        ),
        paymentMethod: b.paymentMethod || 'Awaiting Payment',
        channel: classifyChannel(b.paymentMethod),
        transactionRef: b.transactionRef || '',
        status: b.status || 'Awaiting Payment',
        totalAmount,
        collectedAmount,
        balanceDue,
        rawBooking: b,
      });
    });

    foodOrders.forEach((o) => {
      if (o.orderStatus === 'Cancelled') return;
      const isPaid = o.paymentStatus === 'Paid';
      const totalAmount = Number(o.totalAmount) || 0;
      const collectedAmount = isPaid ? totalAmount : 0;
      const balanceDue = isPaid ? 0 : totalAmount;

      rows.push({
        id: `food-${o.ref}`,
        ref: o.ref,
        source: 'food',
        sourceLabel: 'Food Sale',
        createdAt: o.createdAt || '',
        customerName: o.customerName || 'Customer',
        phone: o.phone || '',
        summaryText:
          (o.items || []).map((i) => `${i.quantity}x ${i.name}`).join(', ') || 'Restaurant Order',
        subDetail:
          o.fulfillmentType === 'pickup'
            ? 'Self Pickup'
            : `Delivery (${o.deliveryZone || 'Nairobi'})`,
        paymentMethod: o.paymentMethod || 'Pay on Delivery',
        channel: classifyChannel(o.paymentMethod),
        transactionRef: o.transactionRef || '',
        status: isPaid ? 'Paid' : o.paymentStatus || 'Pay on Delivery',
        totalAmount,
        collectedAmount,
        balanceDue,
        rawOrder: o,
      });
    });

    rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    const serviceCollected = rows
      .filter((r) => r.source === 'service')
      .reduce((sum, r) => sum + r.collectedAmount, 0);
    const servicePending = rows
      .filter((r) => r.source === 'service')
      .reduce((sum, r) => sum + r.balanceDue, 0);
    const serviceCount = rows.filter((r) => r.source === 'service').length;

    const foodCollected = rows
      .filter((r) => r.source === 'food')
      .reduce((sum, r) => sum + r.collectedAmount, 0);
    const foodPending = rows
      .filter((r) => r.source === 'food')
      .reduce((sum, r) => sum + r.balanceDue, 0);
    const foodCount = rows.filter((r) => r.source === 'food').length;

    const totalCollected = serviceCollected + foodCollected;
    const totalPending = servicePending + foodPending;
    const totalBookedValue = rows.reduce((sum, r) => sum + r.totalAmount, 0);

    // Channel totals for actually collected funds
    const channelMap = new Map();
    rows.forEach((r) => {
      const cur = channelMap.get(r.channel) || { channel: r.channel, collected: 0, count: 0 };
      if (r.collectedAmount > 0) {
        cur.collected += r.collectedAmount;
        cur.count += 1;
      }
      channelMap.set(r.channel, cur);
    });

    const channels = Array.from(channelMap.values())
      .filter((c) => c.collected > 0)
      .sort((a, b) => b.collected - a.collected);

    return {
      entries: rows,
      summary: {
        totalCollected,
        totalPending,
        totalBookedValue,
        serviceCollected,
        servicePending,
        serviceCount,
        foodCollected,
        foodPending,
        foodCount,
        serviceSharePct:
          totalCollected > 0 ? Math.round((serviceCollected / totalCollected) * 100) : 50,
      },
      channelBreakdown: channels,
    };
  }, [bookings, foodOrders]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((row) => {
      if (filter === 'service' && row.source !== 'service') return false;
      if (filter === 'food' && row.source !== 'food') return false;
      if (filter === 'collected' && row.collectedAmount <= 0) return false;
      if (filter === 'pending' && row.balanceDue <= 0) return false;
      if (!q) return true;
      return `${row.ref} ${row.customerName} ${row.phone} ${row.summaryText} ${row.paymentMethod} ${row.transactionRef}`
        .toLowerCase()
        .includes(q);
    });
  }, [entries, filter, search]);

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Reference',
      'Category',
      'Customer',
      'Phone',
      'Description',
      'Channel',
      'Transaction Code',
      'Status',
      'Total (KES)',
      'Collected (KES)',
      'Balance Due (KES)',
    ];
    const lines = [
      headers.map(escapeCsv).join(','),
      ...filteredEntries.map((r) =>
        [
          r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : '',
          r.ref,
          r.sourceLabel,
          r.customerName,
          r.phone,
          r.summaryText,
          r.paymentMethod,
          r.transactionRef,
          r.status,
          r.totalAmount,
          r.collectedAmount,
          r.balanceDue,
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];

    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Dynamite-Signature-Collections-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-5 space-y-5">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#171410] via-[#13110E] to-[#110F0D] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Master Financial Collections</span>
          </span>
          <h2 className="mt-1 text-lg sm:text-xl font-semibold text-white">
            Everything Dynamite Signature Collects
          </h2>
          <p className="mt-0.5 text-xs text-white/60">
            Combined verified revenue, pending payments, and balances across all Catering Services
            and Restaurant Food Sales.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredEntries.length === 0}
          className="btn-outline-gold self-start sm:self-center inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV Statement</span>
        </button>
      </div>

      {/* 4 Financial Breakdown Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-emerald-500/35 bg-[#141210] p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-white/55">
            <span>Grand Total Collected</span>
            <Wallet className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold tabular-nums text-emerald-300 leading-tight">
            {formatKES(summary.totalCollected)}
          </p>
          <p className="mt-1 text-[11px] text-white/50">
            Out of {formatKES(summary.totalBookedValue)} total value
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#141210] p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-white/55">
            <span>Services Collected</span>
            <Briefcase className="h-4 w-4 text-[#D4AF37]" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold tabular-nums text-[#F3DA82] leading-tight">
            {formatKES(summary.serviceCollected)}
          </p>
          <p className="mt-1 text-[11px] text-white/50">
            {summary.serviceCount} {summary.serviceCount === 1 ? 'booking' : 'bookings'} &bull;{' '}
            {formatKES(summary.servicePending)} bal
          </p>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#141210] p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-white/55">
            <span>Foods Sold Collected</span>
            <UtensilsCrossed className="h-4 w-4 text-sky-300" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold tabular-nums text-sky-200 leading-tight">
            {formatKES(summary.foodCollected)}
          </p>
          <p className="mt-1 text-[11px] text-white/50">
            {summary.foodCount} food {summary.foodCount === 1 ? 'order' : 'orders'} &bull;{' '}
            {formatKES(summary.foodPending)} pending
          </p>
        </div>

        <div className="rounded-2xl border border-[#C8102E]/40 bg-[#141210] p-4">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-white/55">
            <span>Uncollected / Balances</span>
            <Clock className="h-4 w-4 text-[#C8102E]" />
          </div>
          <p className="mt-2 text-lg sm:text-2xl font-bold tabular-nums text-rose-200 leading-tight">
            {formatKES(summary.totalPending)}
          </p>
          <p className="mt-1 text-[11px] text-white/50">
            Event balances &amp; unpaid food orders
          </p>
        </div>
      </div>

      {/* Revenue Split & Payment Channels Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {/* Services vs Food Sales Revenue Split */}
        <div className="rounded-2xl border border-white/10 bg-[#141210] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Revenue Mix (Collected)</span>
            <span className="text-[11px] text-white/55">
              {summary.totalCollected > 0
                ? `${summary.serviceSharePct}% Services • ${100 - summary.serviceSharePct}% Foods`
                : 'Awaiting first verified payment'}
            </span>
          </div>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/10 flex">
            <div
              className="h-full bg-gold-gradient transition-all duration-500"
              style={{
                width: `${summary.totalCollected > 0 ? summary.serviceSharePct : 0}%`,
              }}
            />
            <div
              className="h-full bg-sky-400 transition-all duration-500"
              style={{
                width: `${summary.totalCollected > 0 ? 100 - summary.serviceSharePct : 0}%`,
              }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-white/75">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D4AF37]" />
              Services: <strong className="text-[#F3DA82]">{formatKES(summary.serviceCollected)}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-white/75">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
              Foods Sold: <strong className="text-sky-200">{formatKES(summary.foodCollected)}</strong>
            </span>
          </div>
        </div>

        {/* Verified Payment Channels */}
        <div className="rounded-2xl border border-white/10 bg-[#141210] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white inline-flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-[#D4AF37]" />
              Collected by Payment Channel
            </span>
            <span className="text-[11px] text-white/50">Verified payments</span>
          </div>

          {channelBreakdown.length === 0 ? (
            <p className="mt-3 text-xs text-white/50">
              Verified M-Pesa, Bank Transfer, PayPal, and Cash totals will appear here automatically.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {channelBreakdown.map((ch) => (
                <div
                  key={ch.channel}
                  className="rounded-xl border border-white/10 bg-[#0A0A0A] px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-white truncate">{ch.channel}</p>
                    <p className="text-[10px] text-white/45">
                      {ch.count} {ch.count === 1 ? 'payment' : 'payments'}
                    </p>
                  </div>
                  <p className="text-xs font-bold tabular-nums text-emerald-300 shrink-0">
                    {formatKES(ch.collected)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex overflow-x-auto no-scrollbar gap-1.5 pb-0.5">
          {SOURCE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                filter === f.id
                  ? 'bg-gold-gradient text-[#0A0A0A] font-semibold'
                  : 'border border-white/15 bg-[#141210] text-white/70 hover:border-[#D4AF37]/50 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
          <input
            id="collections-ledger-search"
            type="search"
            aria-label="Search company collections by ref, client, or M-Pesa code"
            placeholder="Search ref, client, M-Pesa code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-white/15 bg-[#141210] py-2 pl-9 pr-4 text-xs text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none"
          />
        </div>
      </div>

      {/* Unified Collections Ledger */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141210] py-12 px-4 text-center text-xs text-white/55">
          No company transactions match the current filter yet.
        </div>
      ) : (
        <>
          {/* Mobile Ledger Cards */}
          <div className="lg:hidden space-y-3">
            {filteredEntries.map((row) => (
              <div
                key={row.id}
                className="rounded-2xl border border-white/10 bg-[#141210] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        row.source === 'service'
                          ? 'bg-[#D4AF37]/15 text-[#F3DA82] border border-[#D4AF37]/40'
                          : 'bg-sky-500/15 text-sky-200 border border-sky-400/35'
                      }`}
                    >
                      {row.sourceLabel}
                    </span>
                    <span className="font-mono text-xs font-bold text-white">{row.ref}</span>
                  </div>
                  <StatusBadge status={row.status} size="sm" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-white">{row.customerName}</p>
                  <p className="text-xs text-white/70 line-clamp-2">{row.summaryText}</p>
                  <p className="mt-0.5 text-[11px] text-white/50">
                    {row.paymentMethod}
                    {row.transactionRef ? ` • ${row.transactionRef}` : ''}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#0A0A0A] p-2.5 text-center">
                  <div>
                    <p className="text-[9px] uppercase text-white/45">Total</p>
                    <p className="text-xs font-bold text-white">{formatKES(row.totalAmount)}</p>
                  </div>
                  <div className="border-x border-white/10">
                    <p className="text-[9px] uppercase text-white/45">Collected</p>
                    <p className="text-xs font-bold text-emerald-300">
                      {formatKES(row.collectedAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase text-white/45">Balance</p>
                    <p
                      className={`text-xs font-bold ${
                        row.balanceDue > 0 ? 'text-rose-300' : 'text-emerald-300'
                      }`}
                    >
                      {formatKES(row.balanceDue)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {row.rawBooking && (
                    <button
                      type="button"
                      onClick={() => onInspectBooking?.(row.rawBooking)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-full border border-white/15 bg-[#0A0A0A] px-3 py-1.5 text-xs text-white/80 hover:border-[#D4AF37]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Receipt</span>
                    </button>
                  )}
                  {row.balanceDue > 0 && (
                    <button
                      type="button"
                      disabled={busyRef === row.ref}
                      onClick={() =>
                        row.rawBooking
                          ? onMarkBookingPaid?.(row.ref)
                          : onMarkFoodOrderPaid?.(row.ref)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-black transition disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Mark Collected</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Collections Ledger Table */}
          <div className="hidden lg:block overflow-hidden rounded-2xl border border-white/10 bg-[#141210] shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0F0E0C] text-[10px] uppercase tracking-wider text-white/50">
                    <th className="py-3 px-4">Type &amp; Ref</th>
                    <th className="py-3 px-3.5">Customer &amp; Details</th>
                    <th className="py-3 px-3.5">Payment Channel</th>
                    <th className="py-3 px-3.5 text-right">Collected</th>
                    <th className="py-3 px-3.5 text-right">Balance Due</th>
                    <th className="py-3 px-3.5">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredEntries.map((row) => (
                    <tr key={row.id} className="hover:bg-white/[0.025] transition">
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            row.source === 'service'
                              ? 'bg-[#D4AF37]/15 text-[#F3DA82] border border-[#D4AF37]/40'
                              : 'bg-sky-500/15 text-sky-200 border border-sky-400/35'
                          }`}
                        >
                          {row.sourceLabel}
                        </span>
                        <p className="mt-1 font-mono text-[11px] font-bold text-white">
                          {row.ref}
                        </p>
                      </td>

                      <td className="py-3 px-3.5 align-top max-w-[270px]">
                        <p className="font-semibold text-white">{row.customerName}</p>
                        <p className="text-[11px] text-white/75 line-clamp-1">{row.summaryText}</p>
                        {row.subDetail && (
                          <p className="text-[10px] text-white/45 line-clamp-1">{row.subDetail}</p>
                        )}
                      </td>

                      <td className="py-3 px-3.5 align-top">
                        <p className="text-white/90">{row.paymentMethod}</p>
                        {row.transactionRef && (
                          <p className="font-mono text-[11px] text-[#D4AF37]">
                            {row.transactionRef}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-3.5 align-top text-right tabular-nums whitespace-nowrap">
                        <p className="font-bold text-emerald-300">
                          {formatKES(row.collectedAmount)}
                        </p>
                        <p className="text-[10px] text-white/45">
                          of {formatKES(row.totalAmount)}
                        </p>
                      </td>

                      <td className="py-3 px-3.5 align-top text-right tabular-nums whitespace-nowrap">
                        <p
                          className={`font-semibold ${
                            row.balanceDue > 0 ? 'text-rose-300' : 'text-white/40'
                          }`}
                        >
                          {formatKES(row.balanceDue)}
                        </p>
                      </td>

                      <td className="py-3 px-3.5 align-top whitespace-nowrap">
                        <StatusBadge status={row.status} size="sm" />
                      </td>

                      <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {row.rawBooking && (
                            <button
                              type="button"
                              onClick={() => onInspectBooking?.(row.rawBooking)}
                              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-white/80 hover:border-[#D4AF37] hover:text-[#F3DA82] transition"
                            >
                              <Eye className="h-3 w-3" />
                              <span>Receipt</span>
                            </button>
                          )}
                          {row.balanceDue > 0 && (
                            <button
                              type="button"
                              disabled={busyRef === row.ref}
                              onClick={() =>
                                row.rawBooking
                                  ? onMarkBookingPaid?.(row.ref)
                                  : onMarkFoodOrderPaid?.(row.ref)
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-black transition disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Mark Paid</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

