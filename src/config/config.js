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
   * All secret credentials (Daraja, PayPal, Resend, Neon DB) stay strictly on /api/*.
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
   * SINGLE EASY-TO-REPLACE PHOTOGRAPHY REGISTRY (AUTHENTIC HOUSE PHOTOGRAPHY)
   * Stored in public/images/ — swap or add any path here to update imagery site-wide.
   */
  images: {
    hero: {
      // Optional hosted MP4/WebM clip URL for live flame video hero mode
      videoUrl: '',
      primary: '/images/signature-arancini-hero.jpg',
      secondary: '/images/banquet-seared-fish-chafing.jpg',
    },
    about: {
      chefPortrait: '/images/chef-daniel-studio-portrait.jpg',
      chefActionVideo: '/videos/chef-daniel-live-cooking.mp4',
      chefActionPoster: '/images/chef-daniel-live-poster.jpg',
      banquetShowcaseVideo: '/videos/banquet-buffet-showcase.mp4',
      banquetShowcasePoster: '/images/banquet-buffet-poster.jpg',
      kitchenAction: '/images/banquet-spiced-braised-meat.jpg',
      platingDetail: '/images/plated-croquettes-greens.jpg',
      ctaBanner: '/images/banquet-seared-fish-chafing.jpg',
    },
    services: {
      corporate: '/images/services/service-corporate.jpg',
      wedding: '/images/services/service-wedding.jpg',
      bbq: '/images/services/service-bbq.jpg',
      privateChef: '/images/services/service-private-chef.jpg',
      mealDelivery: '/images/services/service-meal-production.jpg',
      consultancy: '/images/services/service-consultancy.svg',
      menuDevelopment: '/images/services/service-menu-development.jpg',
      culinaryTraining: '/images/services/service-culinary-training.jpg',
      customEvents: '/images/services/service-custom-events.jpg',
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
   * AUTHENTIC HOUSE GALLERY ITEMS (100% REAL DYNAMITE SIGNATURE PHOTOGRAPHY)
   */
  gallery: [
    {
      id: 'gal-1',
      title: 'Golden Artisan Croquettes & Whipped Purée',
      category: 'Private Dining',
      location: 'Muthaiga Residence, Nairobi',
      aspect: 'wide',
      image: '/images/signature-arancini-hero.jpg',
      description:
        'Crisp golden herb croquettes stacked over velvety whipped purée, infused oil, toasted crumbs, and fresh microgreens.',
    },
    {
      id: 'gal-2',
      title: 'Pan-Seared Herb Fish in Lemon-Saffron Cream',
      category: 'Weddings',
      location: 'Karen Estate Banquet, Nairobi',
      aspect: 'tall',
      image: '/images/banquet-seared-fish-chafing.jpg',
      description:
        'Golden-seared fillets nestled in rich citrus-saffron butter sauce, finished with fresh lemon wheels and bell pepper julienne in gold-trim chafing service.',
    },
    {
      id: 'gal-3',
      title: 'Spiced Braised Meat & Bell Pepper Chafing Spread',
      category: 'Corporate',
      location: 'Westlands Executive Summit, Nairobi',
      aspect: 'tall',
      image: '/images/banquet-spiced-braised-meat.jpg',
      description:
        'Slow-braised signature cuts coated in bold spiced tomato-herb reduction, served piping hot from our polished banquet chafers.',
    },
    {
      id: 'gal-4',
      title: 'Crispy Golden Bites Over Wild Greens & Chili-Aioli',
      category: 'Private Dining',
      location: 'Lavington Tasting Table, Nairobi',
      aspect: 'square',
      image: '/images/plated-croquettes-greens.jpg',
      description:
        'Fine-dining stoneware starter pairing crispy golden bites with peppery rocket, baby greens, and smoked chili-aioli swoosh.',
    },
    {
      id: 'gal-5',
      title: 'Parmesan-Herb Arancini Cone & Saffron Dip',
      category: 'Events & Canapés',
      location: 'Runda Cocktail Reception, Nairobi',
      aspect: 'tall',
      image: '/images/gourmet-arancini-cone.jpg',
      description:
        'Crunchy parmesan-dusted arancini served cocktail-style with bright saffron-herb dipping sauce for vibrant celebrations.',
    },
    {
      id: 'gal-6',
      title: 'Artisanal Avocado & Poached Egg Sourdough Brunch',
      category: 'Corporate',
      location: 'Upper Hill Executive Breakfast, Nairobi',
      aspect: 'square',
      image: '/images/gourmet-avocado-poached-eggs.jpg',
      description:
        'Chargrilled sourdough topped with smashed Kenyan avocado, sautéed greens, soft-poached eggs, chili oil swoosh, and freshly brewed Kenyan tea.',
    },
    {
      id: 'gal-7',
      title: 'Chef Daniel Hosting Our Live Outdoor Pasta Station',
      category: 'Chef & Live Stations',
      location: 'Karen Garden Event, Nairobi',
      aspect: 'tall',
      image: '/images/chef-daniel-live-station-white.jpg',
      description:
        'Founder Chef Daniel Evans presenting a freshly tossed plate from our full live garden pasta & condiment station.',
    },
    {
      id: 'gal-8',
      title: 'Chef Daniel Serving a Signature East African Feast Platter',
      category: 'Chef & Live Stations',
      location: 'Private Lounge Dining, Nairobi',
      aspect: 'tall',
      image: '/images/chef-daniel-platter-service.jpg',
      description:
        'Generous silver-platter presentation combining slow-roasted meats, golden potatoes, crisp tenders, rolled injera, and fresh kachumbari.',
    },
    {
      id: 'gal-9',
      title: 'Live Garden Pasta Station & Mise en Place',
      category: 'Chef & Live Stations',
      location: 'Westlands Terrace Reception, Nairobi',
      aspect: 'tall',
      image: '/images/live-pasta-station-setup.jpg',
      description:
        'Black-draped outdoor culinary station outfitted with twin woks, artisanal pasta jars, wooden display risers, and fresh herbs.',
    },
    {
      id: 'gal-10',
      title: 'Artisanal Live Cooking Table & Wok Setup',
      category: 'Chef & Live Stations',
      location: 'Runda Estate Lawn, Nairobi',
      aspect: 'wide',
      image: '/images/live-station-table-prep.jpg',
      description:
        'Spotless outdoor prep counter arranged with glass pasta cylinders, serving boards, and live cooking woks prior to guest service.',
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
        'To lock in your event date and brigade, we require either a 50% deposit upon booking or 100% full payment upfront. For half-payment bookings, the remaining 50% balance is due no later than 3 days before the event date. We support M-Pesa STK Push, M-Pesa Buy Goods Till, and PayPal (USD equivalent), with direct online Bank Transfer coming soon.',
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
      highlight: 'Pan-seared lemon-saffron fish, gold chafing service & bridal VIP dining',
      image: '/images/banquet-seared-fish-chafing.jpg',
    },
    {
      id: 'spot-westlands-summit',
      title: 'East Africa Executive Banking Summit',
      serviceId: 'corporate-catering',
      occasion: 'Corporate Gala / Retreat',
      guests: 180,
      location: 'Westlands, Nairobi',
      highlight: 'Spiced braised meat spread, Halal/Vegan segregation & punctual buffet setup',
      image: '/images/banquet-spiced-braised-meat.jpg',
    },
    {
      id: 'spot-runda-cocktail',
      title: 'Runda Private Garden Tasting & Canapés',
      serviceId: 'custom-event-hosting',
      occasion: 'Birthday Celebration',
      guests: 65,
      location: 'Runda Estate, Nairobi',
      highlight: 'Parmesan-herb arancini cones, plated starters & bespoke cocktail pairing',
      image: '/images/gourmet-arancini-cone.jpg',
    },
  ],

  /**
   * SIGNATURE BUFFET COLLECTION BROCHURE (4 Tiered Experiences + Service Terms)
   */
  buffetCollection: [
    {
      id: 'buffet-kenyan-heritage',
      number: '01',
      title: 'Kenyan & African Heritage Buffet',
      shortTitle: 'Kenyan Heritage',
      badge: 'Heritage Classic',
      pricePerPerson: 1000,
      minGuests: 30,
      tagline: 'Authentic Kenyan flavours with a touch of African hospitality.',
      image: '/images/dish-buffet-spiced-platter.jpg',
      courses: [
        {
          category: 'Main Dishes',
          items: ['Kenyan beef stew', 'Chicken stew'],
        },
        {
          category: 'Traditional Favourites',
          items: ['Mukimo', 'Pilau'],
        },
        {
          category: 'Accompaniments',
          items: ['Ugali', 'Chapati', 'Steamed rice'],
        },
        {
          category: 'Vegetables & Salad',
          items: ['Sukuma wiki', 'Cabbage', 'Mixed vegetables', 'Kachumbari'],
        },
        {
          category: 'Dessert & Beverage',
          items: ['Seasonal fresh fruit', 'Fresh juice and drinking water'],
        },
      ],
    },
    {
      id: 'buffet-afro-arabian',
      number: '02',
      title: 'Afro-Arabian Fusion Buffet',
      shortTitle: 'Afro-Arabian Fusion',
      badge: 'Spiced Fusion',
      pricePerPerson: 1800,
      minGuests: 30,
      tagline: 'A vibrant blend of African culinary traditions and Middle Eastern flavours.',
      image: '/images/dish-roast-lamb-plantains.jpg',
      courses: [
        {
          category: 'Starters',
          items: ['Hummus', 'Arabic bread', 'Vegetable samosas'],
        },
        {
          category: 'Main Dishes',
          items: ['Arabic grilled chicken', 'Beef kebabs'],
        },
        {
          category: 'Rice & Accompaniments',
          items: ['Chicken biryani', 'Arabic spiced rice', 'Chapati', 'Pita bread'],
        },
        {
          category: 'Vegetables, Salad & Sauces',
          items: [
            'Mediterranean roasted vegetables',
            'Fattoush',
            'Arabic cucumber salad',
            'Garlic sauce',
            'Tahini sauce',
          ],
        },
        {
          category: 'Dessert & Beverage',
          items: ['Baklava', 'Fresh fruit', 'Mint lemonade and water'],
        },
      ],
    },
    {
      id: 'buffet-international',
      number: '03',
      title: 'International Continental Buffet',
      shortTitle: 'International Continental',
      badge: 'Executive Choice',
      pricePerPerson: 2500,
      minGuests: 30,
      tagline:
        'An international dining experience inspired by contemporary hotel and restaurant cuisine.',
      image: '/images/banquet-seared-fish-chafing.jpg',
      courses: [
        {
          category: 'Starter',
          items: ['Cream of mushroom soup', 'Dinner rolls'],
        },
        {
          category: 'Main Dishes',
          items: [
            'Herb-roasted chicken',
            'Beef bourguignon',
            'Pan-seared fish fillet with lemon butter sauce',
          ],
        },
        {
          category: 'Rice, Pasta & Potatoes',
          items: [
            'Vegetable pilau',
            'Penne pasta with tomato-basil sauce',
            'Rosemary roasted potatoes',
          ],
        },
        {
          category: 'Vegetables & Salads',
          items: ['Buttered seasonal vegetables', 'Greek salad', 'Garden salad'],
        },
        {
          category: 'Dessert & Beverage',
          items: [
            'Chocolate mousse',
            'Fresh fruit platter',
            'Two varieties of fresh juice and water',
          ],
        },
      ],
    },
    {
      id: 'buffet-world-class',
      number: '04',
      title: 'Premium World-Class Signature Buffet',
      shortTitle: 'Premium Signature',
      badge: 'Flagship Experience',
      pricePerPerson: 3500,
      minGuests: 30,
      tagline:
        'An elevated culinary experience for luxury events, executive functions and exclusive celebrations.',
      image: '/images/plated-croquettes-greens.jpg',
      courses: [
        {
          category: 'Welcome & Soup',
          items: ['Assorted canapés and appetisers', 'Cream of seafood soup'],
        },
        {
          category: 'Signature Main Dishes',
          items: [
            'Slow-roasted beef with red wine jus',
            'Chicken supreme with mushroom cream sauce',
            'Grilled fish fillet with lemon-caper butter',
          ],
        },
        {
          category: 'Rice, Pasta & Potatoes',
          items: [
            'Saffron rice with toasted almonds',
            'Seafood linguine',
            'Dauphinoise potatoes',
          ],
        },
        {
          category: 'Vegetables & Salads',
          items: [
            'Grilled Mediterranean vegetables',
            'Smoked chicken Caesar salad',
            'Mediterranean salad',
          ],
        },
        {
          category: 'Dessert & Beverage',
          items: [
            'Assorted mini pastries',
            'Cheesecake',
            'Chocolate fountain with fruit',
            'Three fresh juice varieties, infused water and soft drinks',
          ],
        },
      ],
    },
  ],

  buffetBookingInfo: [
    {
      label: 'Pricing',
      detail:
        'Prices shown are proposed starting selling prices per person and are subject to final recipe costing, supplier quotations and confirmation of event requirements.',
    },
    {
      label: 'Minimum Booking',
      detail: 'Suggested minimum booking: 30 guests. Smaller events may be quoted separately.',
    },
    {
      label: 'Service & Presentation',
      detail:
        'Buffet setup, service staff, crockery, cutlery, linen and equipment are to be specified in the event quotation.',
    },
    {
      label: 'Transport & Venue',
      detail:
        'Transport, venue hire, special equipment and out-of-town logistics are charged separately where applicable.',
    },
    {
      label: 'Dietary Requirements',
      detail:
        'Vegetarian, vegan, halal and other dietary requirements can be discussed and confirmed before the event.',
    },
    {
      label: 'Final Confirmation',
      detail:
        'Final menu, guest count, service details and quotation must be agreed before the event date.',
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

