/**
 * ============================================================================
 * SHARED AUTHORITATIVE PRICING CATALOG (CLIENT + SERVER SINGLE SOURCE OF TRUTH)
 * ============================================================================
 * Imported by both the React frontend (src/config/config.js) and Vercel
 * Serverless Functions (api/_lib/*) so KES pricing, deposit calculations, and
 * phone normalization are always enforced identically on the server.
 */

export const PRICING_POLICY = {
  currency: 'KES',
  depositPercentage: 0.5,
  balanceDueDaysBeforeEvent: 3,
  defaultKesToUsdRate: 129.0,
};

export const SERVICES_CATALOG = [
  {
    id: 'corporate-catering',
    name: 'Corporate & Institutional Catering',
    shortName: 'Corporate Catering',
    category: 'Catering',
    tagline: 'Executive dining engineered for precision and prestige.',
    description:
      'From boardroom luncheons in Upper Hill and Westlands to diplomatic summits, AGMs, and multi-day conferences, we deliver punctual, refined menus with seamless white-glove execution.',
    startingPrice: 2800,
    pricingModel: 'per_guest',
    unitLabel: 'per guest',
    minGuests: 20,
    quoteEligible: false,
    featured: true,
    image:
      'https://images.unsplash.com/photo-1530062845289-9109b2c9c868?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Executive buffets & individually plated boardroom menus',
      'Artisanal breakfast spreads & barista coffee breaks',
      'Uniformed hospitality stewards & chafing presentation',
    ],
  },
  {
    id: 'wedding-catering',
    name: 'Wedding & Event Catering',
    shortName: 'Weddings & Galas',
    category: 'Events',
    tagline: 'Unforgettable banquets crafted for life’s grandest celebrations.',
    description:
      'Bespoke multi-course wedding banquets, champagne cocktail receptions, ruracio feasts, and milestone galas designed with culinary theatre, custom tasting sessions, and opulent table styling.',
    startingPrice: 3800,
    pricingModel: 'per_guest',
    unitLabel: 'per guest',
    minGuests: 50,
    quoteEligible: false,
    featured: true,
    image:
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Complimentary menu tasting for confirmed bookings',
      'Custom Swahili, Continental, Pan-African & Fusion courses',
      'Dedicated banquet captain & full bridal VIP table service',
    ],
  },
  {
    id: 'outdoor-bbq',
    name: 'Outdoor Catering & BBQ Services',
    shortName: 'Live Fire & BBQ',
    category: 'Live Fire',
    tagline: 'Open-flame theatre, slow-smoked cuts & signature marinades.',
    description:
      'Signature live-fire grill stations featuring prime aged ribeye, gourmet Kenyan nyama choma, sticky smoked ribs, herb-basted lamb, and flame-charred sides cooked live before your guests.',
    startingPrice: 3200,
    pricingModel: 'per_guest',
    unitLabel: 'per guest',
    minGuests: 25,
    quoteEligible: false,
    featured: true,
    image:
      'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Live charcoal, wood-fire & smoker grill stations',
      'Chef-curated signature rubs, chimichurri & smoked glazes',
      'Ideal for garden estates in Karen, Runda, Naivasha & retreats',
    ],
  },
  {
    id: 'private-chef',
    name: 'Private Chef & Personal Dining',
    shortName: 'Private Chef',
    category: 'Bespoke Dining',
    tagline: 'Five-star restaurant tasting menus inside your residence.',
    description:
      'An intimate, bespoke dining experience curated and cooked live in your home or villa by Chef Daniel Evans and his brigade — complete with ingredient sourcing, fine plating, and spotless cleanup.',
    startingPrice: 7500,
    pricingModel: 'per_guest',
    unitLabel: 'per guest',
    minGuests: 2,
    quoteEligible: false,
    featured: true,
    image:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      '5 to 7-course personalized chef’s tasting menus',
      'Optional wine & craft cocktail pairing curation',
      'Complete table dressing & discreet kitchen restoration',
    ],
  },
  {
    id: 'food-production-delivery',
    name: 'Food Production & Meal Delivery',
    shortName: 'Meal Production',
    category: 'Production',
    tagline: 'Chef-prepared gourmet meals delivered fresh at scale.',
    description:
      'High-volume central kitchen production for corporate lunch subscriptions, executive meal boxes, film sets, private clinics, and luxury hospitality partners requiring HACCP-grade consistency.',
    startingPrice: 1800,
    pricingModel: 'per_guest',
    unitLabel: 'per meal box',
    minGuests: 15,
    quoteEligible: false,
    featured: false,
    image:
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Temperature-controlled, punctual Nairobi fleet delivery',
      'Weekly rotating chef menus & macro-balanced options',
      'Eco-luxury branded packaging for corporate teams',
    ],
  },
  {
    id: 'hospitality-consultancy',
    name: 'Hospitality Consultancy',
    shortName: 'Consultancy',
    category: 'Advisory',
    tagline: 'End-to-end culinary strategy for hotels, lodges & restaurants.',
    description:
      'Strategic operational audits, pre-opening kitchen design, SOP creation, service excellence architecture, and profitability turnarounds for restaurants, safari lodges, and boutique hotels across East Africa.',
    startingPrice: 85000,
    pricingModel: 'package',
    unitLabel: 'per engagement',
    minGuests: 1,
    quoteEligible: true,
    featured: false,
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Restaurant & hotel pre-opening operational blueprints',
      'Kitchen workflow, HACCP compliance & waste reduction',
      'Vendor sourcing, F&B P&L optimization & brand positioning',
    ],
  },
  {
    id: 'menu-development',
    name: 'Menu Development & Recipe Costing',
    shortName: 'Menu Engineering',
    category: 'Advisory',
    tagline: 'Signature recipes engineered for flavour and healthy margins.',
    description:
      'Bespoke R&D menu creation, standardized recipe cards, precise portion yield testing, food-cost matrix modeling, and staff handover tastings that elevate guest delight while protecting margins.',
    startingPrice: 55000,
    pricingModel: 'package',
    unitLabel: 'per menu project',
    minGuests: 1,
    quoteEligible: true,
    featured: false,
    image:
      'https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Standardized recipe manuals with exact gram yields',
      'Target food-cost & GP margin engineering spreadsheets',
      'Plating photography guides & allergen documentation',
    ],
  },
  {
    id: 'culinary-training',
    name: 'Culinary Training & Recruitment',
    shortName: 'Training & Staffing',
    category: 'Advisory',
    tagline: 'Building disciplined, five-star kitchen & service brigades.',
    description:
      'Hands-on masterclasses led by Chef Daniel Evans covering modern culinary technique, banquet discipline, food safety, and vetted recruitment of executive chefs, sous chefs, and front-of-house talent.',
    startingPrice: 65000,
    pricingModel: 'package',
    unitLabel: 'per cohort / placement',
    minGuests: 1,
    quoteEligible: true,
    featured: false,
    image:
      'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Bespoke kitchen brigade upskilling & plating masterclasses',
      'Front-of-house luxury hospitality & wine service coaching',
      'Practical trade-tested chef & kitchen staff recruitment',
    ],
  },
  {
    id: 'custom-event-hosting',
    name: 'Custom Event Hosting & Bespoke Celebrations',
    shortName: 'Custom Events',
    category: 'Custom Events',
    tagline: 'Host any event, celebration, or gathering—built entirely around your needs.',
    description:
      'Birthdays, graduation parties, ruracio & traditional ceremonies, anniversaries, baby or bridal showers, housewarmings, product launches, chama dinners, and any personal or community event tailored to your theme, menu, and budget.',
    startingPrice: 2500,
    pricingModel: 'per_guest',
    unitLabel: 'per guest',
    minGuests: 15,
    quoteEligible: true,
    featured: false,
    image:
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=82&fm=webp',
    highlights: [
      'Host birthdays, graduations, ruracio, showers, launches & private parties',
      '100% custom menus, live cooking stations & setups built to your own needs',
      'Flexible hosting across Nairobi estates, gardens, halls & destination venues',
    ],
  },
];

export const EXTRAS_CATALOG = [
  {
    id: 'live-grill-theatre',
    name: 'Live Flame Grill & Carving Station',
    description: 'Dedicated live charcoal grill chef & carved tomahawk/nyama choma theatre',
    price: 25000,
    pricingModel: 'flat',
  },
  {
    id: 'waitstaff-brigade',
    name: 'White-Glove Waitstaff & Banquet Captain',
    description: 'Uniformed hospitality stewards for seamless plated or buffet service',
    price: 18000,
    pricingModel: 'flat',
  },
  {
    id: 'luxury-tableware',
    name: 'Gold-Rimmed Crockery, Crystal & Linen Styling',
    description: 'Fine dining charger plates, gold cutlery, crystal stemware & pressed linens',
    price: 650,
    pricingModel: 'per_guest',
  },
  {
    id: 'mixology-bar',
    name: 'Signature Craft Cocktail & Mocktail Bar',
    description: 'Bespoke botanical mocktails, infused syrups & professional mixologist setup',
    price: 1100,
    pricingModel: 'per_guest',
  },
  {
    id: 'pastry-dessert-table',
    name: 'Artisanal Pastry & Gold-Leaf Dessert Showcase',
    description: 'Curated miniature tarts, chocolate ganache bites & Kenyan coffee station',
    price: 850,
    pricingModel: 'per_guest',
  },
];

/**
 * Pure authoritative KES pricing calculator (used on both client & server)
 */
export function calculateAuthoritativeTotals({
  selectedServiceIds = [],
  selectedExtraIds = [],
  guests = 1,
}) {
  const safeGuests = Math.min(5000, Math.max(1, Math.round(Number(guests) || 1)));
  const uniqueServiceIds = [...new Set(Array.isArray(selectedServiceIds) ? selectedServiceIds : [])];
  const uniqueExtraIds = [...new Set(Array.isArray(selectedExtraIds) ? selectedExtraIds : [])];

  const serviceLineItems = uniqueServiceIds
    .map((id) => SERVICES_CATALOG.find((s) => s.id === id))
    .filter(Boolean)
    .map((service) => {
      const lineTotal =
        service.pricingModel === 'per_guest'
          ? service.startingPrice * safeGuests
          : service.startingPrice;
      return {
        id: service.id,
        name: service.name,
        rate: service.startingPrice,
        pricingModel: service.pricingModel,
        unitLabel: service.unitLabel,
        quoteEligible: service.quoteEligible,
        cost: lineTotal,
      };
    });

  const extraLineItems = uniqueExtraIds
    .map((id) => EXTRAS_CATALOG.find((e) => e.id === id))
    .filter(Boolean)
    .map((extra) => {
      const lineTotal =
        extra.pricingModel === 'per_guest' ? extra.price * safeGuests : extra.price;
      return {
        id: extra.id,
        name: extra.name,
        rate: extra.price,
        pricingModel: extra.pricingModel,
        cost: lineTotal,
      };
    });

  const servicesSubtotal = serviceLineItems.reduce((sum, item) => sum + item.cost, 0);
  const extrasSubtotal = extraLineItems.reduce((sum, item) => sum + item.cost, 0);
  const totalAmount = servicesSubtotal + extrasSubtotal;
  const depositAmount = Math.round(totalAmount * PRICING_POLICY.depositPercentage);
  const hasQuoteEligibleService = serviceLineItems.some((item) => item.quoteEligible);

  return {
    guests: safeGuests,
    serviceLineItems,
    extraLineItems,
    servicesSubtotal,
    extrasSubtotal,
    totalAmount,
    depositAmount,
    remainingIfHalf: totalAmount - depositAmount,
    hasQuoteEligibleService,
  };
}

/**
 * Normalize Kenyan phone numbers to 2547XXXXXXXX / 2541XXXXXXXX format
 */
export function normalizeKenyanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length === 12) return digits;
  if ((digits.startsWith('07') || digits.startsWith('01')) && digits.length === 10) {
    return `254${digits.slice(1)}`;
  }
  if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    return `254${digits}`;
  }
  return null;
}

