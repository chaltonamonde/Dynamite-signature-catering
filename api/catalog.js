import crypto from 'node:crypto';
import { SERVICES_CATALOG } from '../shared/catalog.js';
import { MENU_ADDONS, MENU_ITEMS, RESTAURANT_CONFIG } from '../shared/menuCatalog.js';
import {
  cleanText,
  detectFileMagicType,
  readJsonBody,
  requireMethod,
  sendJson,
  sendServerError,
} from './_lib/http.js';
import { requireAdmin } from './_lib/auth.js';
import {
  ConfigError,
  deleteCatalogEntry,
  getCatalogEntry,
  getMediaAssetById,
  hasDatabaseConfig,
  insertMediaAsset,
  upsertCatalogEntry,
} from './_lib/db.js';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB after client-side resize

function sanitizeImagePath(value, fallback = '') {
  const raw = cleanText(value, 500);
  if (!raw) return fallback;
  // Allow same-origin relative paths (/images/... or /api/catalog?media=...)
  if (raw.startsWith('/')) return raw;
  return fallback;
}

function slugifyId(text, prefix = 'item') {
  const base = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || `${prefix}-${crypto.randomBytes(3).toString('hex')}`;
}

function sanitizeMenuItems(input) {
  if (!Array.isArray(input) || input.length === 0) return null;
  const seen = new Set();
  const validAddonIds = new Set(Object.keys(MENU_ADDONS));
  const cleaned = [];

  for (const raw of input.slice(0, 80)) {
    const name = cleanText(raw?.name, 120);
    if (name.length < 2) continue;

    let id = slugifyId(raw?.id || name, 'dish');
    if (seen.has(id)) {
      id = `${id}-${crypto.randomBytes(2).toString('hex')}`;
    }
    seen.add(id);

    const price = Math.max(0, Math.min(1_000_000, Math.round(Number(raw?.price) || 0)));
    const category = cleanText(raw?.category, 60) || 'Signature Plates';
    const prepTime = cleanText(raw?.prepTime, 30) || '25–35 min';
    const badge = cleanText(raw?.badge, 36) || null;
    const description = cleanText(raw?.description, 420);
    const image = sanitizeImagePath(raw?.image, '/images/signature-arancini-hero.jpg');
    const featured = Boolean(raw?.featured);
    const dietary = Array.isArray(raw?.dietary)
      ? [...new Set(raw.dietary.map((d) => cleanText(d, 30)).filter(Boolean))].slice(0, 6)
      : ['Halal'];
    const defaultSpice = RESTAURANT_CONFIG.spiceLevels.includes(raw?.defaultSpice)
      ? raw.defaultSpice
      : "Chef's Medium";
    const addonIds = Array.isArray(raw?.addonIds)
      ? [...new Set(raw.addonIds.filter((a) => validAddonIds.has(a)))]
      : ['chili-aioli', 'passion-spritz', 'kenyan-dawa'];

    cleaned.push({
      id,
      name,
      category,
      price,
      prepTime,
      badge,
      featured,
      image,
      description,
      dietary,
      defaultSpice,
      addonIds,
    });
  }

  return cleaned.length > 0 ? cleaned : null;
}

function sanitizeServices(input) {
  if (!Array.isArray(input) || input.length === 0) return null;
  const seen = new Set();
  const cleaned = [];

  for (const raw of input.slice(0, 40)) {
    const name = cleanText(raw?.name, 140);
    if (name.length < 2) continue;

    let id = slugifyId(raw?.id || name, 'service');
    if (seen.has(id)) {
      id = `${id}-${crypto.randomBytes(2).toString('hex')}`;
    }
    seen.add(id);

    const startingPrice = Math.max(
      0,
      Math.min(50_000_000, Math.round(Number(raw?.startingPrice) || 0))
    );
    const pricingModel = raw?.pricingModel === 'package' ? 'package' : 'per_guest';
    const unitLabel =
      cleanText(raw?.unitLabel, 40) || (pricingModel === 'package' ? 'per engagement' : 'per guest');
    const minGuests = Math.max(1, Math.min(5000, Math.round(Number(raw?.minGuests) || 1)));
    const shortName = cleanText(raw?.shortName, 40) || name.slice(0, 28);
    const category = cleanText(raw?.category, 40) || 'Catering';
    const tagline = cleanText(raw?.tagline, 180);
    const description = cleanText(raw?.description, 600);
    const image = sanitizeImagePath(raw?.image, '/images/services/service-corporate.jpg');
    const highlights = Array.isArray(raw?.highlights)
      ? raw.highlights.map((h) => cleanText(h, 160)).filter(Boolean).slice(0, 6)
      : [];

    cleaned.push({
      id,
      name,
      shortName,
      category,
      tagline,
      description,
      startingPrice,
      pricingModel,
      unitLabel,
      minGuests,
      quoteEligible: Boolean(raw?.quoteEligible),
      featured: Boolean(raw?.featured),
      image,
      highlights,
    });
  }

  return cleaned.length > 0 ? cleaned : null;
}

export async function getLiveCatalog() {
  if (!hasDatabaseConfig()) {
    return {
      services: SERVICES_CATALOG,
      menuItems: MENU_ITEMS,
      updatedAt: null,
      customized: { services: false, menuItems: false },
    };
  }

  try {
    const [svcRow, menuRow] = await Promise.all([
      getCatalogEntry('services'),
      getCatalogEntry('menu_items'),
    ]);

    const services =
      Array.isArray(svcRow?.data) && svcRow.data.length > 0 ? svcRow.data : SERVICES_CATALOG;
    const menuItems =
      Array.isArray(menuRow?.data) && menuRow.data.length > 0 ? menuRow.data : MENU_ITEMS;

    return {
      services,
      menuItems,
      updatedAt: menuRow?.updated_at || svcRow?.updated_at || null,
      customized: {
        services: Boolean(svcRow?.data?.length),
        menuItems: Boolean(menuRow?.data?.length),
      },
    };
  } catch {
    return {
      services: SERVICES_CATALOG,
      menuItems: MENU_ITEMS,
      updatedAt: null,
      customized: { services: false, menuItems: false },
    };
  }
}

export default async function handler(req, res) {
  if (!requireMethod(req, res, ['GET', 'POST', 'PUT'])) return;

  try {
    // =========================================================================
    // GET /api/catalog?media=<id> — Stream uploaded image with Edge CDN caching
    // GET /api/catalog            — Return live services + restaurant menu
    // =========================================================================
    if (req.method === 'GET') {
      const mediaId = cleanText(req.query?.media, 80);
      if (mediaId) {
        if (!/^[a-zA-Z0-9_-]{4,80}$/.test(mediaId)) {
          sendJson(res, 400, { ok: false, error: 'Invalid media identifier.' });
          return;
        }
        const asset = await getMediaAssetById(mediaId);
        if (!asset) {
          sendJson(res, 404, { ok: false, error: 'Image not found.' });
          return;
        }
        const buffer = Buffer.from(asset.data_base64, 'base64');
        res.statusCode = 200;
        res.setHeader('Content-Type', asset.mime_type || 'image/jpeg');
        res.setHeader('Content-Length', buffer.length);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.end(buffer);
        return;
      }

      const catalog = await getLiveCatalog();
      sendJson(
        res,
        200,
        { ok: true, ...catalog },
        {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          'CDN-Cache-Control': 'no-store',
          'Vercel-CDN-Cache-Control': 'no-store',
        }
      );
      return;
    }

    // All mutations (POST image upload, PUT catalog update) require Admin session
    const session = requireAdmin(req, res);
    if (!session) return;

    // =========================================================================
    // POST /api/catalog — Admin image upload (stored in Neon Postgres media_assets)
    // =========================================================================
    if (req.method === 'POST') {
      const body = await readJsonBody(req, 3.5 * 1024 * 1024);
      const fileName = cleanText(body.fileName, 120) || 'dish-photo.jpg';
      const rawBase64 = String(body.base64 || '').replace(/^data:[^;]+;base64,/, '').trim();

      if (!rawBase64) {
        sendJson(res, 400, { ok: false, error: 'Image data is required.' });
        return;
      }

      const buffer = Buffer.from(rawBase64, 'base64');
      if (buffer.length < 100 || buffer.length > MAX_IMAGE_BYTES) {
        sendJson(res, 400, {
          ok: false,
          error: 'Image must be under 2 MB. Try a smaller or compressed photo.',
        });
        return;
      }

      // Inspect true binary magic bytes (prevent spoofed image uploads)
      const detectedMime = detectFileMagicType(buffer);
      if (!detectedMime || !ALLOWED_IMAGE_TYPES.has(detectedMime)) {
        sendJson(res, 400, {
          ok: false,
          error: 'Invalid image file. Only genuine JPEG, PNG, or WebP photos are supported.',
        });
        return;
      }

      const id = `img-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
      await insertMediaAsset({ id, fileName, mimeType: detectedMime, buffer });

      sendJson(res, 201, {
        ok: true,
        id,
        imageUrl: `/api/catalog?media=${encodeURIComponent(id)}`,
        sizeBytes: buffer.length,
      });
      return;
    }

    // =========================================================================
    // PUT /api/catalog — Save live Services or Restaurant Menu items
    // =========================================================================
    const body = await readJsonBody(req, 1.5 * 1024 * 1024);
    const target = cleanText(body.target, 30);

    if (!['services', 'menu_items'].includes(target)) {
      sendJson(res, 400, { ok: false, error: 'Target must be "services" or "menu_items".' });
      return;
    }

    if (body.action === 'reset') {
      await deleteCatalogEntry(target);
      const fresh = await getLiveCatalog();
      sendJson(res, 200, { ok: true, ...fresh, reset: true });
      return;
    }

    if (target === 'menu_items') {
      const cleaned = sanitizeMenuItems(body.items);
      if (!cleaned) {
        sendJson(res, 400, { ok: false, error: 'Provide at least one valid menu dish.' });
        return;
      }
      await upsertCatalogEntry({
        key: 'menu_items',
        data: cleaned,
        updatedBy: session.sub || 'admin',
      });
      sendJson(res, 200, { ok: true, menuItems: cleaned });
      return;
    }

    const cleanedServices = sanitizeServices(body.items);
    if (!cleanedServices) {
      sendJson(res, 400, { ok: false, error: 'Provide at least one valid catering service.' });
      return;
    }
    await upsertCatalogEntry({
      key: 'services',
      data: cleanedServices,
      updatedBy: session.sub || 'admin',
    });
    sendJson(res, 200, { ok: true, services: cleanedServices });
  } catch (err) {
    if (err instanceof ConfigError) {
      sendJson(res, err.statusCode, { ok: false, error: err.message });
      return;
    }
    if (err.message === 'INVALID_JSON' || err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 400, {
        ok: false,
        error: 'Upload payload too large or invalid JSON. Please use an image under 2 MB.',
      });
      return;
    }
    sendServerError(res, 'api/catalog', err, 'Catalog operation failed.');
  }
}

