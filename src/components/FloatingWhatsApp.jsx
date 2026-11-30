import { MessageCircle } from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '../config/config';

export default function FloatingWhatsApp() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noreferrer"
      aria-label={`Chat on WhatsApp with ${SITE_CONFIG.brand.shortName} (${SITE_CONFIG.brand.phoneDisplay})`}
      className="no-print group fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full border border-[#D4AF37]/40 bg-[#12100E]/95 p-2 pr-2 sm:pr-5 text-white shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#D4AF37]"
    >
      <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-[#0A0A0A] shadow-lg">
        <span className="absolute inset-0 rounded-full bg-[#25D366]/45 animate-ping" />
        <MessageCircle className="relative h-5 w-5 fill-current" />
      </span>
      <span className="hidden sm:flex flex-col leading-tight">
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#D4AF37]">
          WhatsApp Chef Team
        </span>
        <span className="text-xs font-medium text-white group-hover:text-[#F3DA82]">
          {SITE_CONFIG.brand.phoneDisplay}
        </span>
      </span>
    </a>
  );
}

