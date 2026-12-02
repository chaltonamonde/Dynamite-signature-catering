/**
 * ============================================================================
 * DYNAMITE SIGNATURE RESTAURANT — AUTHORITATIVE MENU & ORDER PRICING CATALOG
 * ============================================================================
 * Single source of truth shared between the React frontend (/order, CartDrawer)
 * and Vercel Serverless API (/api/orders.js) so client cart totals always match
 * server-enforced KES totals.
 */

export const RESTAURANT_CONFIG = {
  freeDeliveryThreshold: 6000,
  pickupLocation: 'Dynamite Signature Central Kitchen — Westlands / Lavington, Nairobi',
  kitchenHours: 'Daily: 8:00 AM – 9:30 PM EAT',
  spiceLevels: ['Mild', "Chef's Medium", 'Dynamite Hot'],
};

export const MENU_CATEGORIES = [
  'All',
  'Signature Plates',
  'Live-Fire Grills',
  'Brunch & Bowls',
  'Artisan Bites',
  'Chef Platters',
];

export const DELIVERY_ZONES = [
  {
    id: 'westlands-kilimani',
    label: 'Westlands, Kilimani, Lavington, Kileleshwa & CBD',
    shortLabel: 'Westlands / Kilimani / CBD',
    fee: 300,
    eta: '35–45 min',
  },
  {
    id: 'karen-langata',
    label: "Karen, Lang'ata & Upper Hill",
    shortLabel: "Karen / Lang'ata / Upper Hill",
    fee: 400,
    eta: '40–55 min',
  },
  {
    id: 'runda-muthaiga',
    label: 'Runda, Muthaiga, Gigiri & Kitisuru',
    shortLabel: 'Runda / Muthaiga / Gigiri',
    fee: 450,
    eta: '40–55 min',
  },
  {
    id: 'kiambu-ruaka',
    label: 'Kiambu Road, Ridgeways, Ruaka & South B/C',
    shortLabel: 'Kiambu Rd / Ruaka / South B',
    fee: 550,
    eta: '45–60 min',
  },
];

export const MENU_ADDONS = {
  chimichurri: { id: 'chimichurri', name: 'Signature Herb Chimichurri Dip', price: 150 },
  'chili-aioli': { id: 'chili-aioli', name: 'Smoked Chili-Aioli Dip', price: 150 },
  'garlic-mash': { id: 'garlic-mash', name: 'Creamy Roasted Garlic Mash', price: 350 },
  'truffle-fries': { id: 'truffle-fries', name: 'Parmesan Herb Fries', price: 450 },
  'coastal-pilau': { id: 'coastal-pilau', name: 'Fragrant Coastal Pilau Side', price: 400 },
  'fresh-kachumbari': { id: 'fresh-kachumbari', name: 'Avocado & Herb Kachumbari', price: 250 },
  'kenyan-dawa': { id: 'kenyan-dawa', name: 'Chilled Kenyan Dawa Mocktail', price: 450 },
  'passion-spritz': { id: 'passion-spritz', name: 'Sparkling Passionfruit Mint Cooler', price: 400 },
  'extra-protein': { id: 'extra-protein', name: 'Double Chef Portion Upgrade', price: 650 },
};

export const MENU_ITEMS = [
  {
    id: 'spinach-herb-chicken-roulade',
    name: 'Spinach & Herb Chicken Roulade with Saffron Risotto',
    category: 'Signature Plates',
    price: 2250,
    prepTime: '25–35 min',
    badge: "Chef's Signature",
    featured: true,
    image: '/images/dish-stuffed-chicken-roulade.jpg',
    description:
      'Tender herb-and-spinach stuffed chicken roulade medallions over velvety cream jus, saffron risotto crowned with parmesan tuile, citrus gel, and charred baby vegetables.',
    dietary: ['Halal'],
    defaultSpice: 'Mild',
    addonIds: ['garlic-mash', 'passion-spritz', 'kenyan-dawa', 'extra-protein'],
  },
  {
    id: 'charred-herb-chicken-supreme',
    name: 'Chargrilled Chicken Skewers & Spiced Peanut Satay',
    category: 'Live-Fire Grills',
    price: 1650,
    prepTime: '20–30 min',
    badge: 'Best Seller',
    featured: true,
    image: '/images/dish-chicken-satay-skewers.jpg',
    description:
      'Flame-charred marinated chicken skewers glazed over open fire and nestled in Chef Daniel’s rich roasted peanut-herb satay reduction finished with fresh coriander.',
    dietary: ['Halal', 'Gluten-Free'],
    defaultSpice: "Chef's Medium",
    addonIds: ['coastal-pilau', 'truffle-fries', 'chimichurri', 'passion-spritz'],
  },
  {
    id: 'ember-goat-nyama-choma',
    name: 'Ember-Rubbed Goat Nyama Choma & Golden Plantains',
    category: 'Live-Fire Grills',
    price: 2400,
    prepTime: '30–40 min',
    badge: 'Live Fire',
    featured: true,
    image: '/images/dish-roast-lamb-plantains.jpg',
    description:
      'Succulent slow-roasted Kenyan goat & lamb cuts carved on banana leaf with caramelized golden fried plantains and crisp tomato-onion kachumbari.',
    dietary: ['Halal', 'Gluten-Free'],
    defaultSpice: "Chef's Medium",
    addonIds: ['fresh-kachumbari', 'coastal-pilau', 'chimichurri', 'kenyan-dawa'],
  },
  {
    id: 'watermelon-feta-pesto-crostini',
    name: 'Watermelon, Whipped Feta & Herb Pesto Crostini',
    category: 'Artisan Bites',
    price: 1050,
    prepTime: '15–20 min',
    badge: 'New Arrival',
    featured: true,
    image: '/images/dish-watermelon-feta-crostini.jpg',
    description:
      'Toasted artisanal baguette rounds layered with vibrant garden basil pesto, chilled diced Kenyan watermelon, crumbled feta cheese, and fresh mint leaves.',
    dietary: ['Vegetarian', 'Halal'],
    defaultSpice: 'Mild',
    addonIds: ['chili-aioli', 'passion-spritz', 'kenyan-dawa'],
  },
  {
    id: 'golden-artisan-croquettes',
    name: 'Golden Artisan Croquettes & Whipped Purée',
    category: 'Signature Plates',
    price: 1450,
    prepTime: '20–30 min',
    badge: 'House Favorite',
    featured: true,
    image: '/images/signature-arancini-hero.jpg',
    description:
      'Crisp golden herb croquettes layered over velvety whipped purée, herb-infused oil, toasted crumbs, and fresh microgreens.',
    dietary: ['Halal'],
    defaultSpice: "Chef's Medium",
    addonIds: ['chili-aioli', 'truffle-fries', 'passion-spritz', 'kenyan-dawa'],
  },
  {
    id: 'seared-herb-fish-saffron',
    name: 'Pan-Seared Herb Fish in Lemon-Saffron Cream',
    category: 'Signature Plates',
    price: 2150,
    prepTime: '25–35 min',
    badge: 'Best Seller',
    featured: true,
    image: '/images/banquet-seared-fish-chafing.jpg',
    description:
      'Golden-seared prime fish fillets simmered in velvety lemon-saffron butter reduction with sweet bell pepper julienne and roasted herb sides.',
    dietary: ['Halal', 'Gluten-Free'],
    defaultSpice: 'Mild',
    addonIds: ['garlic-mash', 'coastal-pilau', 'fresh-kachumbari', 'passion-spritz'],
  },
  {
    id: 'spiced-braised-beef-pot',
    name: 'Slow-Braised Spiced Beef & Bell Pepper Reduction',
    category: 'Signature Plates',
    price: 1850,
    prepTime: '25–35 min',
    badge: 'House Favorite',
    featured: false,
    image: '/images/banquet-spiced-braised-meat.jpg',
    description:
      'Tender slow-braised Kenyan beef glazed in Chef Daniel’s aromatic tomato-herb and charred pepper reduction, served piping hot.',
    dietary: ['Halal'],
    defaultSpice: "Chef's Medium",
    addonIds: ['coastal-pilau', 'garlic-mash', 'fresh-kachumbari', 'kenyan-dawa'],
  },
  {
    id: 'chef-daniel-live-penne',
    name: "Chef Daniel's Live-Tossed Spiced Tomato Penne",
    category: 'Signature Plates',
    price: 1550,
    prepTime: '20–25 min',
    badge: 'From Our Video',
    featured: false,
    image: '/images/plated-croquettes-greens.jpg',
    description:
      'Al dente penne wok-tossed to order with roasted Kenyan herbs, rich tomato-pepper reduction, aged parmesan, and fresh garden basil.',
    dietary: ['Vegetarian', 'Halal'],
    defaultSpice: "Chef's Medium",
    addonIds: ['extra-protein', 'chili-aioli', 'passion-spritz', 'kenyan-dawa'],
  },
  {
    id: 'acacia-ribeye-steak',
    name: 'Acacia Flame-Grilled Prime Ribeye (300g)',
    category: 'Live-Fire Grills',
    price: 2650,
    prepTime: '30–40 min',
    badge: 'Live Fire',
    featured: false,
    image: '/images/banquet-spiced-braised-meat.jpg',
    description:
      'Aged Kenyan prime ribeye seared over hardwood embers, basted with rosemary garlic butter, and paired with signature chimichurri.',
    dietary: ['Halal', 'Gluten-Free'],
    defaultSpice: "Chef's Medium",
    addonIds: ['chimichurri', 'truffle-fries', 'garlic-mash', 'kenyan-dawa'],
  },
  {
    id: 'avocado-poached-egg-brunch',
    name: 'Artisanal Avocado & Poached Egg Sourdough',
    category: 'Brunch & Bowls',
    price: 1250,
    prepTime: '15–25 min',
    badge: 'Executive Brunch',
    featured: false,
    image: '/images/gourmet-avocado-poached-eggs.jpg',
    description:
      'Chargrilled sourdough crowned with smashed Kenyan avocado, sautéed greens, soft-poached eggs, chili oil drizzle, and micro-herbs.',
    dietary: ['Vegetarian', 'Halal'],
    defaultSpice: 'Mild',
    addonIds: ['chili-aioli', 'passion-spritz', 'kenyan-dawa'],
  },
  {
    id: 'crispy-bites-wild-greens',
    name: 'Crispy Golden Bites Over Wild Rocket & Aioli',
    category: 'Artisan Bites',
    price: 1150,
    prepTime: '15–25 min',
    badge: 'Chef Pick',
    featured: false,
    image: '/images/plated-croquettes-greens.jpg',
    description:
      'Fine-dining stoneware starter pairing crunchy herb bites with peppery rocket, baby greens, and smoked chili-aioli swoosh.',
    dietary: ['Vegetarian', 'Halal'],
    defaultSpice: "Chef's Medium",
    addonIds: ['chili-aioli', 'truffle-fries', 'passion-spritz'],
  },
  {
    id: 'parmesan-arancini-cone',
    name: 'Parmesan-Herb Arancini Cone & Saffron Dip',
    category: 'Artisan Bites',
    price: 950,
    prepTime: '15–20 min',
    badge: 'Best Seller',
    featured: false,
    image: '/images/gourmet-arancini-cone.jpg',
    description:
      'Crisp parmesan-dusted Italian-Kenyan fusion arancini served hot with bright saffron-herb dipping sauce — ideal for sharing or desk lunches.',
    dietary: ['Vegetarian', 'Halal'],
    defaultSpice: 'Mild',
    addonIds: ['chili-aioli', 'chimichurri', 'passion-spritz'],
  },
  {
    id: 'executive-tasting-box-two',
    name: 'Executive Dining Box For Two',
    category: 'Chef Platters',
    price: 4800,
    prepTime: '35–45 min',
    badge: 'Serves 2',
    featured: false,
    image: '/images/dish-stuffed-chicken-roulade.jpg',
    description:
      'Curated dinner for two featuring Spinach & Herb Chicken Roulade, Pan-Seared Herb Fish, Golden Artisan Croquettes, Coastal Pilau, and 2 Dawa Coolers.',
    dietary: ['Halal'],
    defaultSpice: "Chef's Medium",
    addonIds: ['truffle-fries', 'fresh-kachumbari', 'chimichurri', 'passion-spritz'],
  },
  {
    id: 'dynamite-family-feast-platter',
    name: 'Dynamite Signature Family & Office Platter (4–5 Guests)',
    category: 'Chef Platters',
    price: 8900,
    prepTime: '45–60 min',
    badge: 'Free Delivery',
    featured: false,
    image: '/images/dish-buffet-spiced-platter.jpg',
    description:
      'Generous ready-to-serve banquet spread: Spiced Vegetable Biryani, Rich Tomato-Herb Curry, Chargrilled Flatbread, Ember Goat Choma, Sautéed Peppers & Avocado Kachumbari.',
    dietary: ['Halal'],
    defaultSpice: "Chef's Medium",
    addonIds: ['chimichurri', 'chili-aioli', 'kenyan-dawa', 'passion-spritz'],
  },
];

export const ORDER_STATUS_STEPS = {
  delivery: ['Received', 'Preparing', 'Out for Delivery', 'Delivered'],
  pickup: ['Received', 'Preparing', 'Ready for Pickup', 'Delivered'],
};

export function getMenuItemById(id, menuItems = MENU_ITEMS) {
  const source = Array.isArray(menuItems) && menuItems.length > 0 ? menuItems : MENU_ITEMS;
  return source.find((item) => item.id === id) || null;
}

export function getDeliveryZoneById(id) {
  return DELIVERY_ZONES.find((zone) => zone.id === id) || DELIVERY_ZONES[0];
}

/**
 * Authoritative order pricing calculator shared identically by client & server.
 * @param {{ items: Array<{ itemId: string, quantity: number, addonIds?: string[], spiceLevel?: string, notes?: string }>, fulfillmentType?: 'delivery' | 'pickup', deliveryZoneId?: string, menuItems?: Array }} input
 */
export function calculateOrderTotals({
  items = [],
  fulfillmentType = 'delivery',
  deliveryZoneId = DELIVERY_ZONES[0].id,
  menuItems = MENU_ITEMS,
}) {
  const safeFulfillment = fulfillmentType === 'pickup' ? 'pickup' : 'delivery';
  const zone = getDeliveryZoneById(deliveryZoneId);
  const catalogSource = Array.isArray(menuItems) && menuItems.length > 0 ? menuItems : MENU_ITEMS;

  const lineItems = [];
  let subtotal = 0;
  let totalItemCount = 0;

  if (Array.isArray(items)) {
    for (const raw of items.slice(0, 30)) {
      const dish = getMenuItemById(raw?.itemId, catalogSource);
      if (!dish) continue;

      const quantity = Math.min(25, Math.max(1, Math.round(Number(raw?.quantity) || 1)));
      const allowedAddonSet = new Set(dish.addonIds || []);
      const validAddonIds = Array.isArray(raw?.addonIds)
        ? [...new Set(raw.addonIds.filter((aid) => allowedAddonSet.has(aid) && MENU_ADDONS[aid]))]
        : [];

      const addons = validAddonIds.map((aid) => ({
        id: MENU_ADDONS[aid].id,
        name: MENU_ADDONS[aid].name,
        price: MENU_ADDONS[aid].price,
      }));

      const addonsPerUnit = addons.reduce((sum, a) => sum + a.price, 0);
      const unitPrice = dish.price + addonsPerUnit;
      const lineTotal = unitPrice * quantity;

      const spiceLevel = RESTAURANT_CONFIG.spiceLevels.includes(raw?.spiceLevel)
        ? raw.spiceLevel
        : dish.defaultSpice;
      const notes = String(raw?.notes || '').trim().slice(0, 220);

      lineItems.push({
        itemId: dish.id,
        name: dish.name,
        category: dish.category,
        image: dish.image,
        basePrice: dish.price,
        addons,
        unitPrice,
        quantity,
        lineTotal,
        spiceLevel,
        notes,
      });

      subtotal += lineTotal;
      totalItemCount += quantity;
    }
  }

  const freeDeliveryApplied =
    safeFulfillment === 'delivery' &&
    subtotal >= RESTAURANT_CONFIG.freeDeliveryThreshold &&
    subtotal > 0;

  const deliveryFee =
    safeFulfillment === 'pickup' || subtotal === 0 ? 0 : freeDeliveryApplied ? 0 : zone.fee;

  const totalAmount = subtotal + deliveryFee;
  const amountToFreeDelivery =
    safeFulfillment === 'delivery'
      ? Math.max(0, RESTAURANT_CONFIG.freeDeliveryThreshold - subtotal)
      : 0;

  return {
    lineItems,
    totalItemCount,
    subtotal,
    deliveryFee,
    freeDeliveryApplied,
    amountToFreeDelivery,
    totalAmount,
    fulfillmentType: safeFulfillment,
    deliveryZone: safeFulfillment === 'delivery' ? zone : null,
    eta: safeFulfillment === 'pickup' ? '25–35 min' : zone.eta,
  };
}

