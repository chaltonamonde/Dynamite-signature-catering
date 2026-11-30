/**
 * ============================================================================
 * DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES — MASTER CONFIG FILE
 * ============================================================================
 * Update this single file to customize:
 *   - Brand identity, contact details & social links
 *   - Payment credentials (M-Pesa Till Number, Bank Details, PayPal Sandbox ID, FX rate)
 *   - All 8 Services, starting prices (KES), descriptions & quote flags
 *   - Optional catering add-ons / extras
 *   - All Unsplash placeholder photography URLs (hero, about, services, gallery)
 *   - Testimonials, FAQs, Nairobi delivery zones & mock Admin bookings
 *
 * TODO: Move secret API keys (Daraja Consumer Key/Secret, PayPal Secret) to a
 *       secure backend environment (.env) before launching to production.
 */

export const SITE_CONFIG = {
  brand: {
    name: 'DYNAMITE SIGNATURE',
    fullName: 'DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES',
    shortName: 'Dynamite Signature Catering',
    tagline: 'Exceptional Food. Explosive Experiences.',
    footerSignOff: 'Eat Well. Live Well.',
    founderName: 'Chef Daniel Evans',
    founderTitle: 'Founder & Managing Director',
    location: 'Nairobi, Kenya',
    regionServed: 'Nairobi, Kenya & East Africa',
    phoneDisplay: '+254 763 645 179',
    phoneRaw: '254763645179', // Used for WhatsApp wa.me links & tel:
    email: 'chef-danielevans@hotmail.com',
    website: 'https://dynamitesignaturecatering.co.ke', // TODO: Replace with live production domain
    vision:
      'To be the leading catering and culinary company in East Africa, known for excellence, innovation and exceptional service',
    mission:
      'To consistently deliver high-quality food and outstanding service, creating delightful experiences for every client, every time',
    hours: 'Mon – Sun: 6:30 AM – 10:00 PM EAT (24/7 Event Operations)',
    googleMapsEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127641.17042246095!2d36.7510178!3d-1.2920659!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f1172d84d49a7%3A0xf7cf0254b297924c!2sNairobi%2C%20Kenya!5e0!3m2!1sen!2ske!4v1700000000000!5m2!1sen!2ske',
    socials: {
      instagram: 'https://instagram.com/', // TODO: Add official Instagram handle
      facebook: 'https://facebook.com/', // TODO: Add official Facebook page
      linkedin: 'https://linkedin.com/', // TODO: Add official LinkedIn page
      tiktok: 'https://tiktok.com/', // TODO: Add official TikTok handle
    },
  },

  /**
   * PAYMENT & CHECKOUT CONFIGURATION
   * Replace all placeholders before going live.
   */
  payments: {
    currency: 'KES',
    depositPercentage: 0.5, // 50% deposit option
    balanceDueDaysBeforeEvent: 3, // Remaining balance due 3 days prior to event
    kesToUsdRate: 129.0, // TODO: Optionally fetch live KES/USD exchange rate from backend API

    mpesaStk: {
      enabled: true,
      // TODO: Configure Daraja API credentials securely on your Node/Python/Laravel backend
      shortcode: '174379', // Safaricom Daraja sandbox shortcode placeholder
      callbackUrl: 'https://api.yourdomain.com/api/mpesa/callback', // TODO: Replace with live backend webhook
      environment: 'sandbox', // 'sandbox' | 'production'
    },

    mpesaTill: {
      enabled: true,
      tillNumber: 'TILL_NUMBER_HERE', // TODO: Replace with live Lipa na M-Pesa Buy Goods Till Number
      businessName: 'DYNAMITE SIGNATURE CATERING',
    },

    paypal: {
      enabled: true,
      // TODO: Replace with your live PayPal Business Client ID from developer.paypal.com
      clientId: 'PAYPAL_SANDBOX_CLIENT_ID_HERE',
      environment: 'sandbox', // 'sandbox' | 'production'
      currency: 'USD',
    },

    bankTransfer: {
      enabled: true,
      // TODO: Replace placeholders with official corporate bank details
      bankName: 'BANK_NAME_HERE (e.g., Equity Bank / KCB / Stanbic Kenya)',
      accountName: 'ACCOUNT_NAME_HERE (Dynamite Signature Catering Ltd)',
      accountNumber: 'ACCOUNT_NUMBER_HERE',
      branch: 'BRANCH_NAME_HERE (e.g., Westlands / Upper Hill, Nairobi)',
      swiftCode: 'SWIFT_CODE_HERE',
      paybillRefNote: 'Use your Booking Reference (e.g. DSC-2026-0001) as payment narration',
    },
  },

  /**
   * SINGLE EASY-TO-REPLACE PHOTOGRAPHY REGISTRY (UNSPLASH PLACEHOLDERS)
   * Swap any URL here to update imagery across the entire site instantly.
   */
  images: {
    hero: {
      // TODO: Optionally set heroVideoUrl to a hosted MP4/WebM clip of live flame grilling for video hero mode
      videoUrl: '',
      primary:
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=2000&q=85',
      secondary:
        'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1800&q=85',
    },
    about: {
      chefPortrait:
        'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1200&q=85',
      kitchenAction:
        'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1200&q=85',
      platingDetail:
        'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=85',
      ctaBanner:
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1800&q=85',
    },
    services: {
      corporate:
        'https://images.unsplash.com/photo-1530062845289-9109b2c9c868?auto=format&fit=crop&w=1200&q=85',
      wedding:
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
      bbq:
        'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=85',
      privateChef:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85',
      mealDelivery:
        'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
      consultancy:
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85',
      menuDevelopment:
        'https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&w=1200&q=85',
      culinaryTraining:
        'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=1200&q=85',
    },
  },

  /**
   * ALL 8 SIGNATURE SERVICES
   * pricingModel:
   *   - 'per_guest' -> calculates (guests * basePrice)
   *   - 'package'   -> fixed base engagement fee (guests still recorded for team sizing)
   * quoteEligible: true -> offers "Request Custom Quote" alongside "Pay Now" in Booking Step 4
   */
  services: [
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
        'https://images.unsplash.com/photo-1530062845289-9109b2c9c868?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=1200&q=85',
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
        'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=85',
      highlights: [
        'Host birthdays, graduations, ruracio, showers, launches & private parties',
        '100% custom menus, live cooking stations & setups built to your own needs',
        'Flexible hosting across Nairobi estates, gardens, halls & destination venues',
      ],
    },
  ],

  /**
   * QUICK-SELECT EVENT OCCASIONS (Used in Booking Step 2 — clients can also type any custom need)
   */
  eventOccasions: [
    'Birthday Celebration',
    'Graduation Party',
    'Ruracio / Traditional Ceremony',
    'Anniversary Dinner',
    'Baby / Bridal Shower',
    'Product / Brand Launch',
    'Housewarming / Family Reunion',
    'Church / Community Event',
    'Corporate Gala / Retreat',
    'Wedding Reception',
  ],

  /**
   * OPTIONAL BOOKING EXTRAS / ADD-ONS
   */
  extras: [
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
  ],

  /**
   * MASONRY GALLERY ITEMS
   * Categories must include: 'Weddings', 'Corporate', 'BBQ', 'Private Dining'
   */
  gallery: [
    {
      id: 'gal-1',
      title: 'Karen Estate Candlelit Wedding Banquet',
      category: 'Weddings',
      location: 'Karen, Nairobi',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
      description: '240-guest gold-and-ivory floral wedding reception with 4-course plated dining.',
    },
    {
      id: 'gal-2',
      title: 'Flame-Seared Tomahawk & Herb Butter',
      category: 'BBQ',
      location: 'Runda Garden Grill',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=85',
      description: 'Prime Kenyan beef seared over live acacia embers with smoked rosemary jus.',
    },
    {
      id: 'gal-3',
      title: 'Executive Summit Culinary Spread',
      category: 'Corporate',
      location: 'Westlands, Nairobi',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85',
      description: 'Multi-station international buffet crafted for 180 regional banking executives.',
    },
    {
      id: 'gal-4',
      title: 'Seven-Course Chef’s Tasting Table',
      category: 'Private Dining',
      location: 'Muthaiga Residence',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85',
      description: 'Intimate private anniversary dinner plated live by Chef Daniel Evans.',
    },
    {
      id: 'gal-5',
      title: 'Open-Fire Live Grilling Theatre',
      category: 'BBQ',
      location: 'Great Rift Valley Retreat, Naivasha',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=85',
      description: 'Charcoal-smoked skewers, glazed ribs, and live chef flames under the stars.',
    },
    {
      id: 'gal-6',
      title: 'Champagne Toast & Celebration Service',
      category: 'Weddings',
      location: 'Windsor Golf & Country Club',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85',
      description: 'Cocktail hour canapés and chilled bubbly service for 300 jubilant guests.',
    },
    {
      id: 'gal-7',
      title: 'Seared Prime Ribeye Plated to Order',
      category: 'BBQ',
      location: 'Kitisuru Private Soirée',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=1200&q=85',
      description: 'Medium-rare flame-kissed cuts finished with smoked Maldon sea salt.',
    },
    {
      id: 'gal-8',
      title: 'Diplomatic Gala Reception & Dining',
      category: 'Corporate',
      location: 'Gigiri, Nairobi',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85',
      description: 'High-protocol hospitality and bespoke dietary dining for international delegates.',
    },
    {
      id: 'gal-9',
      title: 'Candlelit Botanical Bridal Setting',
      category: 'Weddings',
      location: 'Limuru Tea Estates',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85',
      description: 'Romantic table curation with warm candlelight, crystal stemware & linen.',
    },
    {
      id: 'gal-10',
      title: 'Artisanal Seafood & Citrus Gastronomy',
      category: 'Private Dining',
      location: 'Lavington Penthouse',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1200&q=85',
      description: 'Coastal Kenyan prawns and saffron reduction served course-by-course.',
    },
    {
      id: 'gal-11',
      title: 'Gourmet Platter & Grazing Experience',
      category: 'Corporate',
      location: 'Upper Hill Executive Lounge',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85',
      description: 'Vibrant chef-crafted sharing boards for corporate product launches.',
    },
    {
      id: 'gal-12',
      title: 'Joyful Guests & Signature Hospitality',
      category: 'Private Dining',
      location: 'Kilimani Courtyard',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=85',
      description: 'Warm laughter, clinking glasses, and memorable plates shared late into the night.',
    },
    {
      id: 'gal-13',
      title: 'Evening Mixology & Ember Cocktails',
      category: 'Corporate',
      location: 'Riverside Drive, Nairobi',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=85',
      description: 'Smoked passionfruit old fashioneds and gold-dusted signature mocktails.',
    },
    {
      id: 'gal-14',
      title: 'Live Kitchen Flames & Chef Brigade',
      category: 'BBQ',
      location: 'Karen Country Club',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1200&q=85',
      description: 'High-heat culinary precision bringing energy and aroma to every event.',
    },
    {
      id: 'gal-15',
      title: 'Golden Hour Garden Celebration',
      category: 'Weddings',
      location: 'Ridgeways Gardens',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=85',
      description: 'Chandeliers, warm gold drapery, and three hundred delighted wedding guests.',
    },
    {
      id: 'gal-16',
      title: 'Decadent Artisanal Dessert Finale',
      category: 'Private Dining',
      location: 'Nyari Estate, Nairobi',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=85',
      description: 'Hand-crafted patisserie paired with single-origin Kenyan AA espresso.',
    },
  ],

  /**
   * CLIENT TESTIMONIALS
   */
  testimonials: [
    {
      id: 'test-1',
      name: 'Wanjiku & Brian Kamau',
      role: 'Wedding Reception — Karen, Nairobi (280 Guests)',
      quote:
        'Chef Daniel Evans and the Dynamite Signature team turned our wedding banquet into pure magic. Every guest is still raving about the live flame-grilled lamb and the effortless, warm white-glove service.',
      rating: 5,
    },
    {
      id: 'test-2',
      name: 'David Ochieng',
      role: 'Head of Corporate Affairs, Savannah Capital — Westlands',
      quote:
        'We have hosted regional summits across Nairobi for a decade, and Dynamite Signature stands in a league of its own. Punctual to the minute, visually breathtaking spreads, and bold, unforgettable flavours.',
      rating: 5,
    },
    {
      id: 'test-3',
      name: 'Dr. Amina Hassan',
      role: 'Private 40th Birthday Tasting — Muthaiga',
      quote:
        'Having Chef Daniel cook a seven-course tasting dinner right in our home felt like dining at a Michelin-starred restaurant in Nairobi. Even our Halal and vegan guests felt thoroughly spoiled.',
      rating: 5,
    },
    {
      id: 'test-4',
      name: 'Grace Mwangi',
      role: 'General Manager, Rift Horizon Boutique Lodge',
      quote:
        'Their hospitality consultancy and menu recipe costing cut our kitchen food waste by 22% within two months while elevating our dining scores to #1 in the region. Truly transformative leadership.',
      rating: 5,
    },
  ],

  /**
   * FAQ ACCORDION ITEMS
   */
  faqs: [
    {
      question: 'What are your deposit and payment terms?',
      answer:
        'To lock in your event date and brigade, we require either a 50% deposit upon booking or 100% full payment upfront. For half-payment bookings, the remaining 50% balance is due no later than 3 days before the event date. We accept M-Pesa STK Push, M-Pesa Buy Goods Till, PayPal (USD equivalent), and local Bank Transfer.',
    },
    {
      question: 'What is your cancellation and rescheduling policy?',
      answer:
        'Cancellations made more than 14 days prior to the event receive a 75% refund of the deposit paid or a complimentary one-time date transfer within 6 months. Cancellations between 7–14 days prior qualify for a 50% credit toward a future event. Cancellations under 7 days before the event are non-refundable as fresh produce and brigade allocations are already committed.',
    },
    {
      question: 'Which areas in Nairobi and Kenya do you serve?',
      answer:
        'We serve all of Nairobi Metropolitan — including Karen, Westlands, Runda, Muthaiga, Gigiri, Kilimani, Lavington, Kitisuru, Upper Hill, Lang’ata, Kiambu, and Ruaka — with complimentary logistics within central Nairobi zones. We also cater destination weddings, corporate retreats, and hospitality consultancies across Naivasha, Nanyuki, Mombasa, Kisumu, and East Africa.',
    },
    {
      question: 'Can you accommodate Halal, Vegan, Gluten-Free, or custom dietary needs?',
      answer:
        'Absolutely. Every menu is tailored around your guests. We strictly segregate utensils and prep stations for Halal, vegetarian, vegan, nut-free, dairy-free, and gluten-sensitive guests so everyone enjoys the exact same standard of flavour and presentation.',
    },
    {
      question: 'Do you provide crockery, cutlery, chafing dishes, and waitstaff?',
      answer:
        'Yes. Our full-service catering packages can include gold-rimmed fine porcelain, crystal stemware, polished chafing dishes, live BBQ grill stations, pressed table linens, and our uniformed hospitality brigade. You can select these directly as extras inside our booking form.',
    },
    {
      question: 'How does booking Hospitality Consultancy, Menu Costing, or Training work?',
      answer:
        'For advisory services (Hospitality Consultancy, Menu Development & Recipe Costing, and Culinary Training & Recruitment), you may either pay the standard initial engagement retainer immediately online or select "Request Custom Quote" at Step 4 of our booking wizard for a tailored proposal from Chef Daniel Evans within 24 hours.',
    },
  ],

  /**
   * NAIROBI & REGIONAL DELIVERY ZONES
   */
  deliveryAreas: [
    'Westlands & Parklands',
    'Karen & Lang’ata',
    'Runda, Gigiri & Muthaiga',
    'Kilimani, Kileleshwa & Lavington',
    'Upper Hill & Nairobi CBD',
    'Kitisuru, Nyari & Spring Valley',
    'Kiambu, Ridgeways & Limuru',
    'Naivasha, Nanyuki & East Africa (Destination)',
  ],

  /**
   * INITIAL MOCK BOOKINGS FOR THE ADMIN DASHBOARD
   * Seeded into localStorage on first visit so the Admin Portal feels alive immediately.
   */
  initialMockBookings: [
    {
      ref: 'DSC-2026-0001',
      createdAt: '2026-11-18T09:30:00Z',
      clientName: 'Wanjiku Kamau',
      email: 'wanjiku.kamau@example.co.ke',
      phone: '+254 712 345 678',
      services: [
        { id: 'wedding-catering', name: 'Wedding & Event Catering', rate: 3800, pricingModel: 'per_guest' },
      ],
      extras: [
        { id: 'luxury-tableware', name: 'Gold-Rimmed Crockery, Crystal & Linen Styling', cost: 130000 },
      ],
      eventDate: '2026-12-19',
      eventTime: '13:00',
      venue: 'Karen Blixen Gardens, Nairobi',
      guests: 200,
      dietary: ['Halal', 'Vegetarian'],
      specialRequests: 'Bridal sweetheart table with signature gold-leaf dessert platter.',
      totalAmount: 890000,
      paymentPlan: 'half', // 'half' | 'full' | 'quote'
      amountPaid: 445000,
      remainingBalance: 445000,
      paymentMethod: 'M-Pesa STK Push',
      transactionRef: 'SKM94X21PQ',
      status: 'Deposit Paid', // 'Paid' | 'Deposit Paid' | 'Pending Verification' | 'Quote Requested'
    },
    {
      ref: 'DSC-2026-0002',
      createdAt: '2026-11-22T14:15:00Z',
      clientName: 'David Ochieng — Savannah Capital',
      email: 'd.ochieng@savannahcapital.co.ke',
      phone: '+254 722 890 411',
      services: [
        { id: 'corporate-catering', name: 'Corporate & Institutional Catering', rate: 2800, pricingModel: 'per_guest' },
      ],
      extras: [
        { id: 'waitstaff-brigade', name: 'White-Glove Waitstaff & Banquet Captain', cost: 18000 },
      ],
      eventDate: '2026-12-08',
      eventTime: '11:30',
      venue: 'GTC Executive Tower, Westlands',
      guests: 120,
      dietary: ['Gluten-Free', 'Vegan'],
      specialRequests: 'VIP boardroom coffee station ready by 8:30 AM.',
      totalAmount: 354000,
      paymentPlan: 'full',
      amountPaid: 354000,
      remainingBalance: 0,
      paymentMethod: 'Bank Transfer',
      transactionRef: 'EFT-KCB-884102',
      proofFileName: 'savannah_capital_rtgs_receipt.pdf',
      status: 'Paid',
    },
    {
      ref: 'DSC-2026-0003',
      createdAt: '2026-11-26T17:45:00Z',
      clientName: 'Kevin Mutua',
      email: 'kmutua@nairobihomes.ke',
      phone: '+254 701 554 219',
      services: [
        { id: 'outdoor-bbq', name: 'Outdoor Catering & BBQ Services', rate: 3200, pricingModel: 'per_guest' },
      ],
      extras: [
        { id: 'live-grill-theatre', name: 'Live Flame Grill & Carving Station', cost: 25000 },
        { id: 'mixology-bar', name: 'Signature Craft Cocktail & Mocktail Bar', cost: 66000 },
      ],
      eventDate: '2026-12-14',
      eventTime: '16:00',
      venue: 'Runda Evergreen Estate',
      guests: 60,
      dietary: ['Halal'],
      specialRequests: 'Extra smoked nyama choma ribs & spicy tamarind glaze.',
      totalAmount: 283000,
      paymentPlan: 'half',
      amountPaid: 141500,
      remainingBalance: 141500,
      paymentMethod: 'M-Pesa Till Number',
      transactionRef: 'SLB72K09RM',
      status: 'Pending Verification',
    },
    {
      ref: 'DSC-2026-0004',
      createdAt: '2026-11-28T11:05:00Z',
      clientName: 'Dr. Amina Hassan',
      email: 'amina.hassan@medcare.or.ke',
      phone: '+254 733 612 908',
      services: [
        { id: 'private-chef', name: 'Private Chef & Personal Dining', rate: 7500, pricingModel: 'per_guest' },
      ],
      extras: [
        { id: 'pastry-dessert-table', name: 'Artisanal Pastry & Gold-Leaf Dessert Showcase', cost: 10200 },
      ],
      eventDate: '2026-12-21',
      eventTime: '19:30',
      venue: 'Muthaiga Road Residence',
      guests: 12,
      dietary: ['Halal', 'Nut-Free'],
      specialRequests: 'Seven-course pairing menu with non-alcoholic botanical elixirs.',
      totalAmount: 100200,
      paymentPlan: 'full',
      amountPaid: 100200,
      remainingBalance: 0,
      paymentMethod: 'PayPal',
      transactionRef: 'PP-SANDBOX-992841',
      status: 'Paid',
    },
    {
      ref: 'DSC-2026-0005',
      createdAt: '2026-11-29T16:20:00Z',
      clientName: 'Grace Mwangi — Rift Horizon Lodge',
      email: 'gm@rifthorizonlodge.com',
      phone: '+254 720 448 310',
      services: [
        { id: 'hospitality-consultancy', name: 'Hospitality Consultancy', rate: 85000, pricingModel: 'package' },
        { id: 'menu-development', name: 'Menu Development & Recipe Costing', rate: 55000, pricingModel: 'package' },
      ],
      extras: [],
      eventDate: '2027-01-12',
      eventTime: '10:00',
      venue: 'Lake Naivasha South Shore',
      guests: 18,
      dietary: [],
      specialRequests: 'Full 3-day kitchen audit, new dinner menu R&D, and costing sheet for 18 chefs.',
      totalAmount: 140000,
      paymentPlan: 'quote',
      amountPaid: 0,
      remainingBalance: 140000,
      paymentMethod: 'Custom Quote Requested',
      transactionRef: 'QUOTE-REQ',
      status: 'Quote Requested',
    },
  ],
};

/**
 * Formatting helpers
 */
export function formatKES(amount) {
  const num = Number(amount) || 0;
  return `KES ${Math.round(num).toLocaleString('en-KE')}`;
}

export function formatUSDFromKES(kesAmount) {
  const usd = (Number(kesAmount) || 0) / SITE_CONFIG.payments.kesToUsdRate;
  return `$${usd.toFixed(2)} USD`;
}

export function getWhatsAppUrl(customMessage = '') {
  const defaultMsg =
    customMessage ||
    `Hello Chef Daniel Evans & Dynamite Signature Catering! I would love to inquire about booking your culinary services.`;
  return `https://wa.me/${SITE_CONFIG.brand.phoneRaw}?text=${encodeURIComponent(defaultMsg)}`;
}

export function getBalanceDueDate(eventDateStr) {
  if (!eventDateStr) return '3 days prior to event';
  const dt = new Date(`${eventDateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '3 days prior to event';
  dt.setDate(dt.getDate() - SITE_CONFIG.payments.balanceDueDaysBeforeEvent);
  return dt.toLocaleDateString('en-KE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

