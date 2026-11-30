# DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES

> **Exceptional Food. Explosive Experiences.**  
> Led by **Chef Daniel Evans** (Founder & Managing Director) — Nairobi, Kenya.  
> *"Eat Well. Live Well."*

A luxury, mobile-first React + Tailwind CSS frontend built for Nairobi's premier catering, live BBQ, private chef, and hospitality consultancy brand. All configuration (pricing, images, M-Pesa Till Number, PayPal ID, and bank details) lives in a single file (`src/config/config.js`), and every backend integration point is clearly marked with a `// TODO:` comment.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production bundle
npm run preview
```

---

## Folder Structure

```text
├── index.html                        # SEO meta tags, Open Graph, JSON-LD, Google Fonts
├── vite.config.js                    # Vite + React + Tailwind CSS v4 plugin
├── public/
│   └── favicon.svg                   # Custom gold & ember flame crest favicon
└── src/
    ├── main.jsx                      # React Router & BookingProvider mount
    ├── App.jsx                       # Route definitions & persistent layout chrome
    ├── index.css                     # Luxury obsidian/gold/red tokens, shimmer & print PDF CSS
    ├── config/
    │   └── config.js                 # SINGLE CONFIG FILE: prices, images, Till, Bank, PayPal, FAQs
    ├── context/
    │   └── BookingContext.jsx        # Booking state, KES calculator, localStorage sync & Admin actions
    ├── services/
    │   └── paymentHandlers.js        # Mock Daraja STK Push, Till, PayPal, Bank upload & templates (TODOs)
    ├── components/
    │   ├── BrandLogo.jsx             # Custom SVG gold/crimson flame crest + Cinzel wordmark
    │   ├── Navbar.jsx                # Sticky scroll-reactive navbar + mobile drawer + Book Now CTA
    │   ├── Footer.jsx                # Luxury footer with "Eat Well. Live Well." sign-off
    │   ├── FloatingWhatsApp.jsx      # Floating WhatsApp concierge button (+254 763 645 179)
    │   ├── DatePickerCalendar.jsx    # Custom calendar picker blocking past dates
    │   ├── ReceiptView.jsx           # Booking confirmation, printable PDF receipt & email/WhatsApp templates
    │   ├── FaqAccordion.jsx          # Accessible FAQ accordion
    │   ├── TestimonialsSlider.jsx    # Interactive client testimonial carousel
    │   ├── LightboxModal.jsx         # Fullscreen keyboard-navigable gallery lightbox
    │   ├── StatusBadge.jsx           # Paid / Deposit Paid / Pending Verification / Quote Requested badges
    │   ├── SectionHeading.jsx        # Editorial serif heading with gold hairline
    │   └── Reveal.jsx                # Smooth IntersectionObserver scroll reveal
    └── pages/
        ├── HomePage.jsx              # Full-screen hero, About preview, Services, Why Choose Us, Gallery, Reviews, FAQ, CTA
        ├── AboutPage.jsx             # Story, Chef Daniel Evans, Vision & Mission, Pillars
        ├── ServicesPage.jsx          # All 8 services with KES pricing & direct "Book This Service"
        ├── GalleryPage.jsx           # Masonry gallery with category filters & lightbox
        ├── BookingPage.jsx           # 4-step booking wizard (multi-select, blocked-past-date calendar, live KES total)
        ├── CheckoutPage.jsx          # 50% Deposit vs 100% Full + M-Pesa STK / Till / PayPal / Bank Transfer
        ├── ContactPage.jsx           # Contact form, WhatsApp CTA, Nairobi map embed & FAQ
        └── AdminPage.jsx             # Mock Admin Dashboard (bookings, payment status, verify/mark as paid)
```

---

## Configuration & Backend Integration Checklist

1. **Edit `src/config/config.js`** to replace:
   - `payments.mpesaTill.tillNumber` (`TILL_NUMBER_HERE`)
   - `payments.bankTransfer` (`bankName`, `accountName`, `accountNumber`, `branch`, `swiftCode`)
   - `payments.paypal.clientId` (`PAYPAL_SANDBOX_CLIENT_ID_HERE`) & `kesToUsdRate`
   - `images.*` (Unsplash placeholder URLs or your own CDN photography / `hero.videoUrl`)
   - `services[].startingPrice` and `extras[].price`
2. **Search for `TODO:`** across `src/services/paymentHandlers.js`, `src/context/BookingContext.jsx`, and `src/pages/AdminPage.jsx` to wire up:
   - Safaricom Daraja M-Pesa STK Push & callback webhook
   - M-Pesa C2B Till verification
   - Live `@paypal/react-paypal-js` capture
   - Bank transfer proof-of-payment file upload (S3 / R2 / GCS)
   - Database persistence (Supabase / PostgreSQL / Firebase) & Admin authentication
   - Transactional Email (Resend / SendGrid) & WhatsApp Cloud API notifications
