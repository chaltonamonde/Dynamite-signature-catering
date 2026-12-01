/**
 * ============================================================================
 * DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES — MASTER CONFIG FILE
 * ============================================================================
 * Pricing catalog is imported from shared/catalog.js (shared with /api/*
 * serverless routes so client estimates always match authoritative server totals).
 * Sensitive API keys live strictly in Vercel Environment Variables (.env.example).
 */

import {
  EXTRAS_CATALOG,
  PRICING_POLICY,
  SERVICES_CATALOG,
} from '../../shared/catalog.js';

const env = import.meta.env || {};
const cleanEnv = (key, fallback = '') => String(env[key] || fallback).trim();

const mpesaTillNumber = cleanEnv('VITE_MPESA_TILL_NUMBER');
const bankName = cleanEnv('VITE_BANK_NAME');
const bankAccountName = cleanEnv('VITE_BANK_ACCOUNT_NAME');
const bankAccountNumber = cleanEnv('VITE_BANK_ACCOUNT_NUMBER');
const bankBranch = cleanEnv('VITE_BANK_BRANCH');
const bankSwift = cleanEnv('VITE_BANK_SWIFT');
const fxRate = Number(cleanEnv('VITE_KES_TO_USD_RATE')) || PRICING_POLICY.defaultKesToUsdRate;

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
    website: cleanEnv('VITE_SITE_URL', 'https://dynamite-signature-catering.vercel.app'),
    vision:
      'To be the leading catering and culinary company in East Africa, known for excellence, innovation and exceptional service',
    mission:
      'To consistently deliver high-quality food and outstanding service, creating delightful experiences for every client, every time',
    hours: 'Mon – Sun: 6:30 AM – 10:00 PM EAT (24/7 Event Operations)',
    googleMapsEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127641.17042246095!2d36.7510178!3d-1.2920659!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f1172d84d49a7%3A0xf7cf0254b297924c!2sNairobi%2C%20Kenya!5e0!3m2!1sen!2ske!4v1700000000000!5m2!1sen!2ske',
    socials: {
      instagram: cleanEnv('VITE_SOCIAL_INSTAGRAM'),
      facebook: cleanEnv('VITE_SOCIAL_FACEBOOK'),
      linkedin: cleanEnv('VITE_SOCIAL_LINKEDIN'),
      tiktok: cleanEnv('VITE_SOCIAL_TIKTOK'),
    },
  },

  /**
   * PAYMENT & CHECKOUT DISPLAY CONFIGURATION
   * Non-secret public display details are injected via VITE_* environment variables.
   * All secret credentials (Daraja, PayPal, Resend, Supabase) stay strictly on /api/*.
   */
  payments: {
    currency: PRICING_POLICY.currency,
    depositPercentage: PRICING_POLICY.depositPercentage,
    balanceDueDaysBeforeEvent: PRICING_POLICY.balanceDueDaysBeforeEvent,
    kesToUsdRate: fxRate,

    mpesaStk: {
      enabled: true,
    },

    mpesaTill: {
      enabled: Boolean(mpesaTillNumber),
      tillNumber: mpesaTillNumber,
      businessName: 'DYNAMITE SIGNATURE CATERING',
    },

    paypal: {
      enabled: true,
      currency: 'USD',
    },

    bankTransfer: {
      enabled: Boolean(bankName && bankAccountNumber),
      bankName,
      accountName: bankAccountName,
      accountNumber: bankAccountNumber,
      branch: bankBranch,
      swiftCode: bankSwift,
      paybillRefNote: 'Use your Booking Reference (e.g. DSC-2026-0001) as payment narration',
    },
  },

  /**
   * SINGLE EASY-TO-REPLACE PHOTOGRAPHY REGISTRY (UNSPLASH PLACEHOLDERS)
   * Swap any URL here to update imagery across the entire site instantly.
   */
  images: {
    hero: {
      // Optional hosted MP4/WebM clip URL for live flame video hero mode
      videoUrl: '',
      primary:
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=82&fm=webp',
      secondary:
        'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1800&q=82&fm=webp',
    },
    about: {
      chefPortrait:
        'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1200&q=82&fm=webp',
      kitchenAction:
        'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1200&q=82&fm=webp',
      platingDetail:
        'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=82&fm=webp',
      ctaBanner:
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1800&q=82&fm=webp',
    },
    services: {
      corporate:
        'https://images.unsplash.com/photo-1530062845289-9109b2c9c868?auto=format&fit=crop&w=1200&q=82&fm=webp',
      wedding:
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=82&fm=webp',
      bbq:
        'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=82&fm=webp',
      privateChef:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=82&fm=webp',
      mealDelivery:
        'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=82&fm=webp',
      consultancy:
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=82&fm=webp',
      menuDevelopment:
        'https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&w=1200&q=82&fm=webp',
      culinaryTraining:
        'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?auto=format&fit=crop&w=1200&q=82&fm=webp',
    },
  },

  /**
   * ALL 9 SIGNATURE SERVICES (Imported from shared/catalog.js — single source of truth)
   */
  services: SERVICES_CATALOG,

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
   * OPTIONAL BOOKING EXTRAS / ADD-ONS (Imported from shared/catalog.js)
   */
  extras: EXTRAS_CATALOG,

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
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: '240-guest gold-and-ivory floral wedding reception with 4-course plated dining.',
    },
    {
      id: 'gal-2',
      title: 'Flame-Seared Tomahawk & Herb Butter',
      category: 'BBQ',
      location: 'Runda Garden Grill',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Prime Kenyan beef seared over live acacia embers with smoked rosemary jus.',
    },
    {
      id: 'gal-3',
      title: 'Executive Summit Culinary Spread',
      category: 'Corporate',
      location: 'Westlands, Nairobi',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Multi-station international buffet crafted for 180 regional banking executives.',
    },
    {
      id: 'gal-4',
      title: 'Seven-Course Chef’s Tasting Table',
      category: 'Private Dining',
      location: 'Muthaiga Residence',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Intimate private anniversary dinner plated live by Chef Daniel Evans.',
    },
    {
      id: 'gal-5',
      title: 'Open-Fire Live Grilling Theatre',
      category: 'BBQ',
      location: 'Great Rift Valley Retreat, Naivasha',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Charcoal-smoked skewers, glazed ribs, and live chef flames under the stars.',
    },
    {
      id: 'gal-6',
      title: 'Champagne Toast & Celebration Service',
      category: 'Weddings',
      location: 'Windsor Golf & Country Club',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Cocktail hour canapés and chilled bubbly service for 300 jubilant guests.',
    },
    {
      id: 'gal-7',
      title: 'Seared Prime Ribeye Plated to Order',
      category: 'BBQ',
      location: 'Kitisuru Private Soirée',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Medium-rare flame-kissed cuts finished with smoked Maldon sea salt.',
    },
    {
      id: 'gal-8',
      title: 'Diplomatic Gala Reception & Dining',
      category: 'Corporate',
      location: 'Gigiri, Nairobi',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'High-protocol hospitality and bespoke dietary dining for international delegates.',
    },
    {
      id: 'gal-9',
      title: 'Candlelit Botanical Bridal Setting',
      category: 'Weddings',
      location: 'Limuru Tea Estates',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Romantic table curation with warm candlelight, crystal stemware & linen.',
    },
    {
      id: 'gal-10',
      title: 'Artisanal Seafood & Citrus Gastronomy',
      category: 'Private Dining',
      location: 'Lavington Penthouse',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Coastal Kenyan prawns and saffron reduction served course-by-course.',
    },
    {
      id: 'gal-11',
      title: 'Gourmet Platter & Grazing Experience',
      category: 'Corporate',
      location: 'Upper Hill Executive Lounge',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Vibrant chef-crafted sharing boards for corporate product launches.',
    },
    {
      id: 'gal-12',
      title: 'Joyful Guests & Signature Hospitality',
      category: 'Private Dining',
      location: 'Kilimani Courtyard',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Warm laughter, clinking glasses, and memorable plates shared late into the night.',
    },
    {
      id: 'gal-13',
      title: 'Evening Mixology & Ember Cocktails',
      category: 'Corporate',
      location: 'Riverside Drive, Nairobi',
      aspect: 'tall',
      image:
        'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Smoked passionfruit old fashioneds and gold-dusted signature mocktails.',
    },
    {
      id: 'gal-14',
      title: 'Live Kitchen Flames & Chef Brigade',
      category: 'BBQ',
      location: 'Karen Country Club',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'High-heat culinary precision bringing energy and aroma to every event.',
    },
    {
      id: 'gal-15',
      title: 'Golden Hour Garden Celebration',
      category: 'Weddings',
      location: 'Ridgeways Gardens',
      aspect: 'wide',
      image:
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=82&fm=webp',
      description: 'Chandeliers, warm gold drapery, and three hundred delighted wedding guests.',
    },
    {
      id: 'gal-16',
      title: 'Decadent Artisanal Dessert Finale',
      category: 'Private Dining',
      location: 'Nyari Estate, Nairobi',
      aspect: 'square',
      image:
        'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=82&fm=webp',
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
   * CURATED SAMPLE MENUS (Interactive 4-tab showcase on Services page)
   */
  sampleMenus: [
    {
      id: 'swahili-wedding',
      tabLabel: 'Swahili & Gala Wedding',
      title: 'The Royal Nairobi & Coastal Wedding Banquet',
      serviceId: 'wedding-catering',
      occasion: 'Wedding Reception',
      startingPerGuest: 3800,
      tags: ['Halal Ready', 'Plated or Buffet', 'Complimentary Tasting'],
      courses: {
        starters: [
          'Spiced Lamu prawn skewers with tamarind-mango glaze',
          'Charred heirloom tomato & Kenyan avocado bruschetta (V)',
          'Warm cardamom-infused butternut velouté with toasted pepitas',
        ],
        mains: [
          'Slow-braised rosemary & garlic Kenyan lamb shoulder jus',
          'Pan-seared herb-crusted red snapper in coconut saffron reduction',
          'Acacia-smoked prime beef medallions with green peppercorn cream',
        ],
        sides: [
          'Fragrant coastal pilau with caramelized onions & cashew nuts',
          'Creamy roasted garlic mash & charred broccolini (V)',
          'Kachumbari micro-herb salad with passionfruit vinaigrette',
        ],
        desserts: [
          'Dark chocolate ganache tart finished with 24k edible gold dust',
          'Passionfruit & Kenyan vanilla bean panna cotta',
          'Single-origin Kenyan AA espresso & spiced chai station',
        ],
      },
    },
    {
      id: 'executive-corporate',
      tabLabel: 'Executive Boardroom',
      title: 'Upper Hill & Westlands Summit Menu',
      serviceId: 'corporate-catering',
      occasion: 'Corporate Gala / Retreat',
      startingPerGuest: 2800,
      tags: ['Punctual Setup', 'Dietary Segregated', 'Barista Coffee'],
      courses: {
        starters: [
          'Artisanal mini croissants, smoked salmon blinis & seasonal fruit flutes',
          'Roasted red pepper hummus & spiced chickpea flatbreads (Vegan)',
          'Chilled cucumber, mint & citrus detox shooters',
        ],
        mains: [
          'Lemon-thyme grilled chicken supreme with wild mushroom jus',
          'Chargrilled beef fillet strips with chimichurri & baby potatoes',
          'Thai-inspired coconut vegetable curry with jasmine rice (Vegan/GF)',
        ],
        sides: [
          'Herb-steamed basmati rice & honey-glazed baby carrots',
          'Mediterranean quinoa, feta & roasted courgette salad',
          'Artisanal sourdough rolls with whipped herb butter',
        ],
        desserts: [
          'Assorted miniature lemon meringue & berry patisserie tarts',
          'Fresh tropical mango, pineapple & mint platter',
          'Freshly brewed Kenyan filter coffee & premium herbal teas',
        ],
      },
    },
    {
      id: 'live-fire-bbq',
      tabLabel: 'Acacia Live-Fire BBQ',
      title: 'Open-Flame Grill & Gourmet Nyama Choma Theatre',
      serviceId: 'outdoor-bbq',
      occasion: 'Housewarming / Family Reunion',
      startingPerGuest: 3200,
      tags: ['Live Grill Chefs', 'Wood & Charcoal Fire', 'Ideal for Estates'],
      courses: {
        starters: [
          'Char-grilled halloumi & rosemary skewers with chili honey',
          'Smoked beef samosas with roasted garlic & coriander chutney',
          'Flame-blistered sweet corn ribs dusted with smoked paprika',
        ],
        mains: [
          'Prime aged Kenyan ribeye & tomahawk carved live at the grill',
          'Signature goat nyama choma basted in Chef Daniel’s ember rub',
          'Sticky tamarind-glazed short ribs & herb-marinated chicken thighs',
        ],
        sides: [
          'Crispy herb mukimo croquettes & rosemary roasted baby potatoes',
          'Sautéed collard greens (sukuma) with toasted garlic & sesame',
          'Fresh avocado kachumbari & smoky grilled pineapple salsa',
        ],
        desserts: [
          'Fire-caramelized grilled pineapple with vanilla bean gelato',
          'Warm double-chocolate campfire brownies with salted caramel',
          'Spiced Kenyan dawa mocktails & smoked citrus refreshers',
        ],
      },
    },
    {
      id: 'private-chef',
      tabLabel: '7-Course Private Chef',
      title: 'Chef Daniel’s Intimate Residence Tasting',
      serviceId: 'private-chef',
      occasion: 'Anniversary Dinner',
      startingPerGuest: 7500,
      tags: ['Cooked Live In-Home', 'Fine Dining Plating', 'Wine Pairing Ready'],
      courses: {
        starters: [
          'Amuse-bouche: seared diver scallop on spiced cauliflower purée',
          'Cured Rift Valley trout carpaccio with citrus oil & micro-herbs',
          'Wild forest mushroom cappuccino with truffle foam',
        ],
        mains: [
          'Butter-basted prime tenderloin with smoked bone-marrow jus',
          'Pan-roasted herb duck breast with hibiscus & berry glaze',
          'Palate cleanser: chilled passionfruit & basil sorbet',
        ],
        sides: [
          'Dauphinoise potato mille-feuille & charred baby asparagus',
          'Truffle-glazed heirloom baby carrots & crispy shallots',
          'House-baked rosemary focaccia with aged balsamic reduction',
        ],
        desserts: [
          'Valrhona chocolate sphere melted table-side with warm espresso',
          'Handcrafted Kenyan macadamia & sea-salt petit fours',
          'Curated digestif coffee & botanical herbal infusions',
        ],
      },
    },
  ],

  /**
   * SIGNATURE PAST EVENT SPOTLIGHTS (Compact 3-card showcase on Gallery page)
   */
  eventSpotlights: [
    {
      id: 'spot-karen-wedding',
      title: 'Karen Estate Candlelit Wedding Banquet',
      serviceId: 'wedding-catering',
      occasion: 'Wedding Reception',
      guests: 280,
      location: 'Karen, Nairobi',
      highlight: '4-course Swahili-Continental banquet, bridal VIP service & gold tableware',
      image:
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=82&fm=webp',
    },
    {
      id: 'spot-westlands-summit',
      title: 'East Africa Executive Banking Summit',
      serviceId: 'corporate-catering',
      occasion: 'Corporate Gala / Retreat',
      guests: 180,
      location: 'Westlands, Nairobi',
      highlight: 'Multi-station international spread, Halal/Vegan segregation & live barista bar',
      image:
        'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=82&fm=webp',
    },
    {
      id: 'spot-runda-bbq',
      title: 'Runda Acacia Live-Fire Garden Soirée',
      serviceId: 'outdoor-bbq',
      occasion: 'Birthday Celebration',
      guests: 65,
      location: 'Runda Estate, Nairobi',
      highlight: 'Live tomahawk carving station, signature nyama choma & smoked craft mocktails',
      image:
        'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=82&fm=webp',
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

