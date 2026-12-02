import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const CONSENT_KEY = 'dsc_kdpa_analytics_consent_v1';
const GA_ID = String(import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();

function loadGoogleAnalytics(measurementId) {
  if (!measurementId || typeof document === 'undefined') return;
  if (document.getElementById('dsc-ga4-script')) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  gtag('config', measurementId, { anonymize_ip: true });

  const script = document.createElement('script');
  script.id = 'dsc-ga4-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

/**
 * KDPA 2019 Cookie & Analytics Consent Notice.
 * Only renders when optional analytics (VITE_GA_MEASUREMENT_ID) is enabled,
 * and never loads third-party scripts until the visitor explicitly accepts.
 */
export default function CookieNotice() {
  const [choice, setChoice] = useState(() => {
    if (!GA_ID || typeof window === 'undefined') return 'not_needed';
    try {
      return window.localStorage.getItem(CONSENT_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (GA_ID && choice === 'accepted') {
      loadGoogleAnalytics(GA_ID);
    }
  }, [choice]);

  if (!GA_ID || choice) return null;

  const handleSelect = (val) => {
    setChoice(val);
    try {
      window.localStorage.setItem(CONSENT_KEY, val);
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  return (
    <aside
      role="dialog"
      aria-label="Privacy and analytics preferences"
      className="no-print fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 rounded-2xl border border-[#D4AF37]/40 bg-[#12100E]/95 p-4 text-xs text-white/80 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" />
        <div className="space-y-2">
          <p className="font-semibold text-white">Privacy &amp; Analytics (KDPA 2019)</p>
          <p className="leading-relaxed text-white/65">
            We use essential storage for your booking bag and optional anonymous analytics to
            improve speed and menus. Read our{' '}
            <Link to="/privacy" className="text-[#F3DA82] underline hover:text-white">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleSelect('accepted')}
              className="btn-gold rounded-full px-3.5 py-1.5 text-[11px] font-semibold"
            >
              Accept Analytics
            </button>
            <button
              type="button"
              onClick={() => handleSelect('declined')}
              className="rounded-full border border-white/20 px-3.5 py-1.5 text-[11px] text-white/75 hover:border-[#D4AF37]/50 hover:text-white transition"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

