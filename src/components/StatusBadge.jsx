import { CheckCircle2, Clock, FileText, ShieldCheck } from 'lucide-react';

const STATUS_STYLES = {
  Paid: {
    bg: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300',
    printBg: 'print:bg-emerald-50 print:text-emerald-800 print:border-emerald-400',
    icon: CheckCircle2,
  },
  'Deposit Paid': {
    bg: 'bg-[#D4AF37]/15 border-[#D4AF37]/50 text-[#F3DA82]',
    printBg: 'print:bg-amber-50 print:text-amber-900 print:border-amber-500',
    icon: ShieldCheck,
  },
  'Pending Verification': {
    bg: 'bg-[#C8102E]/18 border-[#C8102E]/55 text-rose-200',
    printBg: 'print:bg-rose-50 print:text-rose-800 print:border-rose-400',
    icon: Clock,
  },
  'Quote Requested': {
    bg: 'bg-sky-500/15 border-sky-400/45 text-sky-200',
    printBg: 'print:bg-sky-50 print:text-sky-800 print:border-sky-400',
    icon: FileText,
  },
  'Awaiting Payment': {
    bg: 'bg-amber-500/15 border-amber-400/45 text-amber-200',
    printBg: 'print:bg-amber-50 print:text-amber-800 print:border-amber-400',
    icon: Clock,
  },
  'Payment Failed': {
    bg: 'bg-rose-500/20 border-rose-400/55 text-rose-200',
    printBg: 'print:bg-rose-50 print:text-rose-800 print:border-rose-400',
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

