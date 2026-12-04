import { Component } from 'react';
import { Flame, MessageCircle, RefreshCw } from 'lucide-react';
import { getWhatsAppUrl } from '../config/config';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Always log to browser console for debugging
    console.error('[ErrorBoundary]', error, errorInfo);

    // Optional lightweight Sentry intake when VITE_SENTRY_DSN is configured
    const dsn = String(import.meta.env.VITE_SENTRY_DSN || '').trim();
    if (!dsn) return;
    try {
      const parsed = new URL(dsn);
      const publicKey = parsed.username;
      const projectId = parsed.pathname.replace(/^\/+/, '');
      if (!publicKey || !projectId) return;
      const endpoint = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/?sentry_key=${encodeURIComponent(publicKey)}&sentry_version=7`;
      const event = {
        message: String(error?.message || 'React runtime error').slice(0, 300),
        level: 'error',
        platform: 'javascript',
        extra: { componentStack: String(errorInfo?.componentStack || '').slice(0, 1200) },
      };
      const payload = `${JSON.stringify({ dsn })}\n${JSON.stringify({ type: 'event' })}\n${JSON.stringify(event)}`;
      fetch(endpoint, { method: 'POST', body: payload, keepalive: true }).catch(() => {});
    } catch {
      // Ignore telemetry formatting errors
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#0A0A0A] px-4 py-20 text-white flex items-center justify-center">
        <div className="max-w-lg w-full rounded-3xl border border-[#D4AF37]/35 bg-[#141210] p-7 sm:p-9 text-center shadow-2xl space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#0A0A0A] text-[#C8102E]">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold text-white">Something Went Wrong</h1>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            An unexpected display issue occurred. Please reload the page, or reach Chef Daniel
            Evans&rsquo; desk directly on WhatsApp and we will assist you immediately.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reload Page</span>
            </button>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="btn-outline-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              <span>WhatsApp Concierge</span>
            </a>
          </div>
        </div>
      </div>
    );
  }
}

