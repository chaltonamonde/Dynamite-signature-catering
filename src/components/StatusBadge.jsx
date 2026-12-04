import { CheckCircle2, ChefHat, Clock, FileText, PackageCheck, ShieldCheck, Truck, XCircle } from 'lucide-react';

const STATUS_STYLES = {
  Paid: {
    bg: 'bg-ink border-ink text-card',
    printBg: 'print:bg-ink print:text-card print:border-ink',
    icon: CheckCircle2,
  },
  Delivered: {
    bg: 'bg-ink border-ink text-card',
    printBg: 'print:bg-ink print:text-card print:border-ink',
    icon: CheckCircle2,
  },
  'Deposit Paid': {
    bg: 'bg-gold/15 border-gold text-goldtext',
    printBg: 'print:bg-bg print:text-goldtext print:border-gold',
    icon: ShieldCheck,
  },
  Received: {
    bg: 'bg-bg border-line text-muted',
    printBg: 'print:bg-bg print:text-muted print:border-line',
    icon: Clock,
  },
  Preparing: {
    bg: 'bg-gold/15 border-gold text-goldtext',
    printBg: 'print:bg-bg print:text-goldtext print:border-gold',
    icon: ChefHat,
  },
  'Out for Delivery': {
    bg: 'bg-gold/15 border-gold text-goldtext',
    printBg: 'print:bg-bg print:text-goldtext print:border-gold',
    icon: Truck,
  },
  'Ready for Pickup': {
    bg: 'bg-gold/15 border-gold text-goldtext',
    printBg: 'print:bg-bg print:text-goldtext print:border-gold',
    icon: PackageCheck,
  },
  'Pay on Delivery': {
    bg: 'bg-bg border-line text-muted',
    printBg: 'print:bg-bg print:text-muted print:border-line',
    icon: Clock,
  },
  Cancelled: {
    bg: 'bg-card border-ink text-ink',
    printBg: 'print:bg-card print:text-ink print:border-ink',
    icon: XCircle,
  },
  'Pending Verification': {
    bg: 'bg-bg border-line text-ink',
    printBg: 'print:bg-bg print:text-ink print:border-line',
    icon: Clock,
  },
  'Quote Requested': {
    bg: 'bg-bg border-line text-muted',
    printBg: 'print:bg-bg print:text-muted print:border-line',
    icon: FileText,
  },
  'Awaiting Payment': {
    bg: 'bg-bg border-line text-muted',
    printBg: 'print:bg-bg print:text-muted print:border-line',
    icon: Clock,
  },
  'Payment Failed': {
    bg: 'bg-card border-ink text-ink',
    printBg: 'print:bg-card print:text-ink print:border-ink',
    icon: Clock,
  },
};

export default function StatusBadge({ status, size = 'md' }) {
  const cfg = STATUS_STYLES[status] || STATUS_STYLES['Pending Verification'];
  const Icon = cfg.icon;
  const padding = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs sm:text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium tracking-wide ${padding} ${cfg.bg} ${cfg.printBg}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}
