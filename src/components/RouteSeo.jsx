import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../config/config';

const ROUTE_META = {
  '/': {
    title: 'Dynamite Signature Catering & Culinary Experiences | Luxury Catering in Nairobi, Kenya',
    description:
      'Exceptional Food. Explosive Experiences. Luxury wedding banquets, corporate dining, live-fire BBQ, private chefs & hospitality consultancy in Nairobi led by Chef Daniel Evans.',
  },
  '/about': {
    title: 'About Chef Daniel Evans | Dynamite Signature Catering Nairobi',
    description:
      'Discover the story, vision, mission, and culinary leadership of Chef Daniel Evans and Dynamite Signature Catering & Culinary Experiences across Kenya and East Africa.',
  },
  '/services': {
    title: 'Catering Services & KES Pricing | Dynamite Signature Catering Nairobi',
    description:
      'Explore all 9 signature culinary services: corporate catering, weddings, live BBQ, private chef, meal production, custom event hosting, consultancy, menu costing & training.',
  },
  '/menus': {
    title: 'Culinary Menu Atelier & Event Tasting Showcase | Dynamite Signature Catering',
    description:
      'Explore chef-crafted signature plates, acacia live-fire grills, artisanal brunch, and gourmet banquet platters tailored exclusively for catered events in Nairobi.',
  },
  '/order': {
    title: 'Culinary Menu Atelier & Event Tasting Showcase | Dynamite Signature Catering',
    description:
      'Explore chef-crafted signature plates, acacia live-fire grills, artisanal brunch, and gourmet banquet platters tailored exclusively for catered events in Nairobi.',
  },
  '/gallery': {
    title: 'Signature Event & Food Gallery | Dynamite Signature Catering',
    description:
      'Browse candlelit Karen weddings, executive Westlands summits, acacia-flame BBQ grills, and intimate private chef dinners curated across Nairobi.',
  },
  '/booking': {
    title: 'Book Your Event & Live KES Estimator | Dynamite Signature Catering',
    description:
      'Configure services, event date, guest count, dietary preferences, and optional upgrades with instant KES estimates and 50% deposit booking.',
  },
  '/checkout': {
    title: 'Secure Checkout | Dynamite Signature Catering',
    description:
      'Complete your 50% deposit or full event settlement via M-Pesa STK Push, M-Pesa Till, PayPal, or Bank Transfer.',
    noindex: true,
  },
  '/contact': {
    title: 'Contact & Event Concierge | Dynamite Signature Catering Nairobi',
    description:
      'Reach Chef Daniel Evans’ concierge desk on WhatsApp, phone, or email for weddings, corporate events, private dining, and hospitality consultancy across Nairobi & East Africa.',
  },
  '/track': {
    title: 'Track My Booking & Receipt | Dynamite Signature Catering',
    description:
      'Look up your live catering booking status, remaining balance due date, and official PDF receipt using your booking reference and email.',
  },
  '/privacy': {
    title: 'Privacy Policy (KDPA 2019) | Dynamite Signature Catering',
    description:
      'How Dynamite Signature Catering collects, protects, and manages personal booking and payment verification data under the Kenya Data Protection Act, 2019.',
  },
  '/terms': {
    title: 'Booking Terms & Cancellation Policy | Dynamite Signature Catering',
    description:
      'Review our 50% deposit terms, 3-day balance due schedule, cancellation & rescheduling tiers, and dietary safety terms.',
  },
};

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const meta = ROUTE_META[cleanPath] || {
      title: 'Page Not Found | Dynamite Signature Catering',
      description: 'The requested page could not be found on Dynamite Signature Catering.',
      noindex: true,
    };

    const base = SITE_CONFIG.brand.website.replace(/\/+$/, '');
    const canonicalUrl = `${base}${cleanPath === '/' ? '/' : cleanPath}`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');
    upsertCanonical(canonicalUrl);
  }, [pathname]);

  return null;
}

