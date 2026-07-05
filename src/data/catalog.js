// ── Mock data layer: products, listings, price history, FX ──────────────────

export const FX = {
  SGD_PHP: 41.6,
  SGD_USD: 0.74,
  updated: '2h ago',
};

export const MARKETS = {
  SG: { id: 'SG', label: 'Singapore', short: 'SG', flag: '🇸🇬', currency: 'SGD' },
  PH: { id: 'PH', label: 'Philippines', short: 'PH', flag: '🇵🇭', currency: 'PHP' },
};

export const PLATFORMS = {
  shopee: { id: 'shopee', label: 'Shopee', color: '#D4714E' },
  lazada: { id: 'lazada', label: 'Lazada', color: '#4E7DD4' },
  amazon: { id: 'amazon', label: 'Amazon', color: '#C49A3C' },
  brand: { id: 'brand', label: 'Brand store', color: '#9C8878' },
};

// Amazon has no domestic PH marketplace (PRD §5.5)
export const platformsForMarket = (market) =>
  market === 'PH' ? ['shopee', 'lazada', 'brand'] : ['shopee', 'lazada', 'amazon', 'brand'];

export const CATEGORIES = [
  { id: 'diapers', label: 'Diapers', emoji: '🧷', sub: 'Sizes NB–XXL', from: 28 },
  { id: 'formula', label: 'Formula', emoji: '🍼', sub: 'Stages 1–4', from: 32 },
  { id: 'wipes', label: 'Wipes', emoji: '🧻', sub: 'All types', from: 12 },
  { id: 'bath', label: 'Bath & care', emoji: '🛁', sub: 'Tubs, soap, cream', from: 25 },
  { id: 'strollers', label: 'Strollers', emoji: '🚼', sub: 'Prams & pushchairs', from: 180 },
  { id: 'carseats', label: 'Car seats', emoji: '💺', sub: 'Infant & toddler', from: 120 },
  { id: 'sleep', label: 'Sleep', emoji: '🛏️', sub: 'Cots, mattresses', from: 90 },
  { id: 'nursing', label: 'Nursing', emoji: '🩹', sub: 'Pads, pillows, care', from: 15 },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);

// listings: current price per market per platform, in that market's currency.
// dip: typical % drop on double-day sale events (drives history + prediction).
export const PRODUCTS = [
  {
    id: 'pampers-bd-m80',
    name: 'Pampers Baby Dry M 80pc',
    brand: 'Pampers',
    category: 'diapers',
    emoji: '🧷',
    unit: { count: 80, label: 'diaper' },
    dip: 0.15,
    popular: true,
    trending: true,
    desc: 'Up to 12h dryness · size M · tape',
    listings: {
      SG: { shopee: 31.9, lazada: 33.5, amazon: 35.0, brand: 36.9 },
      PH: { shopee: 1100, lazada: 1180, brand: 1250 },
    },
  },
  {
    id: 'huggies-nf-m64',
    name: 'Huggies Natural Fit M 64pc',
    brand: 'Huggies',
    category: 'diapers',
    emoji: '🧷',
    unit: { count: 64, label: 'diaper' },
    dip: 0.12,
    popular: true,
    trending: true,
    atLow: true,
    desc: 'Soft-fit waistband · size M · tape',
    listings: {
      SG: { shopee: 26.9, lazada: 28.5, amazon: 29.9 },
      PH: { shopee: 680, lazada: 720 },
    },
  },
  {
    id: 'pampers-bd-m68',
    name: 'Pampers Baby Dry M 68pc',
    brand: 'Pampers',
    category: 'diapers',
    emoji: '🧷',
    unit: { count: 68, label: 'diaper' },
    dip: 0.08,
    nearHigh: true,
    desc: 'Up to 12h dryness · size M · tape',
    listings: {
      SG: { lazada: 27.9, shopee: 29.4 },
      PH: null,
    },
  },
  {
    id: 'mamypoko-pants-m58',
    name: 'MamyPoko Pants M 58pc',
    brand: 'MamyPoko',
    category: 'diapers',
    emoji: '🧷',
    unit: { count: 58, label: 'diaper' },
    dip: 0.1,
    desc: 'Extra absorb pants · size M',
    listings: {
      SG: { shopee: 27.4, brand: 30.0 },
      PH: { shopee: 620, lazada: 640 },
    },
  },
  {
    id: 'friso-gold-2-900',
    name: 'Friso Gold Stage 2 900g',
    brand: 'Friso',
    category: 'formula',
    emoji: '🍼',
    unit: { count: 9, label: '100g' },
    dip: 0.06,
    popular: true,
    trending: true,
    nearHigh: true,
    desc: 'Follow-on formula · 6–12 months',
    listings: {
      SG: { lazada: 42.5, shopee: 43.9, brand: 44.9 },
      PH: { shopee: 1506, lazada: 1580, brand: 1650 },
    },
  },
  {
    id: 'friso-gold-1-900',
    name: 'Friso Gold Stage 1 900g',
    brand: 'Friso',
    category: 'formula',
    emoji: '🍼',
    unit: { count: 9, label: '100g' },
    dip: 0.07,
    desc: 'Infant formula · 0–6 months',
    listings: {
      SG: { lazada: 41.0, shopee: 42.2 },
      PH: { shopee: 1560, lazada: 1620 },
    },
  },
  {
    id: 'enfamil-a-1-900',
    name: 'Enfamil A+ Stage 1 900g',
    brand: 'Enfamil',
    category: 'formula',
    emoji: '🍼',
    unit: { count: 9, label: '100g' },
    dip: 0.09,
    desc: 'Infant formula · DHA+ · 0–6 months',
    listings: {
      SG: { shopee: 52.9, lazada: 54.5, amazon: 55.9 },
      PH: { shopee: 2100, lazada: 2180 },
    },
  },
  {
    id: 'mamypoko-wipes-90x4',
    name: 'Mamypoko Wipes 90pc × 4',
    brand: 'MamyPoko',
    category: 'wipes',
    emoji: '🧻',
    unit: { count: 360, label: 'wipe' },
    dip: 0.11,
    desc: '99% pure water · 4-pack bundle',
    listings: {
      SG: { shopee: 36.4, lazada: 37.9 },
      PH: { shopee: 1181, lazada: 1240 },
    },
  },
  {
    id: 'pigeon-wipes-80x6',
    name: 'Pigeon Baby Wipes 80pc × 6',
    brand: 'Pigeon',
    category: 'wipes',
    emoji: '🧻',
    unit: { count: 480, label: 'wipe' },
    dip: 0.1,
    desc: 'Chamomile · 6-pack bundle',
    listings: {
      SG: { lazada: 13.9, shopee: 14.5 },
      PH: { shopee: 560 },
    },
  },
  {
    id: 'richell-bath-tub',
    name: 'Richell Baby Bath Tub',
    brand: 'Richell',
    category: 'bath',
    emoji: '🛁',
    unit: null,
    dip: 0.08,
    atLow: true,
    desc: 'Foldable · newborn to 6M',
    listings: {
      SG: { shopee: 45.0, lazada: 47.9 },
      PH: { lazada: 1900 },
    },
  },
  {
    id: 'joie-mytrax-flex',
    name: 'Joie Mytrax Flex Stroller',
    brand: 'Joie',
    category: 'strollers',
    emoji: '🚼',
    unit: null,
    dip: 0.14,
    popular: true,
    desc: 'Lightweight · reversible · newborn-ready',
    listings: {
      SG: { shopee: 389, lazada: 415, brand: 449 },
      PH: { shopee: 16500, lazada: 17200 },
    },
  },
  {
    id: 'joie-spin-360',
    name: 'Joie Spin 360 Car Seat',
    brand: 'Joie',
    category: 'carseats',
    emoji: '💺',
    unit: null,
    dip: 0.12,
    desc: 'Rotating · rear/forward facing · 0–4y',
    listings: {
      SG: { lazada: 329, shopee: 339, brand: 359 },
      PH: { shopee: 14500 },
    },
  },
  {
    id: 'boori-cot',
    name: 'Boori Turin Baby Cot',
    brand: 'Boori',
    category: 'sleep',
    emoji: '🛏️',
    unit: null,
    dip: 0.1,
    desc: 'Solid timber · convertible · 0–3y',
    listings: {
      SG: { shopee: 560, brand: 590 },
      PH: null,
    },
  },
  {
    id: 'nursing-set',
    name: 'Nursing pads 100pc + rash cream set',
    brand: 'Lansinoh',
    category: 'nursing',
    emoji: '🩹',
    unit: null,
    dip: 0.09,
    desc: 'Nursing essentials · bundled',
    listings: {
      SG: { lazada: 28.9, shopee: 30.5 },
      PH: { shopee: 1140 },
    },
  },
];

export const productById = (id) => PRODUCTS.find((p) => p.id === id);

// ── Price history (deterministic, generated) ────────────────────────────────

const DAY = 86400000;
const DOUBLE_DAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => [m, m]);

function isNearSaleEvent(ts, windowDays = 4) {
  const d = new Date(ts);
  for (const [m, day] of DOUBLE_DAYS) {
    const ev = new Date(d.getFullYear(), m - 1, day).getTime();
    const diff = (ts - ev) / DAY;
    if (diff >= 0 && diff < windowDays) return true;
  }
  return false;
}

function hashSeed(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  return h / 997;
}

function roundPrice(v, currency) {
  if (currency === 'PHP') return Math.round(v / 5) * 5;
  return Math.round(v * 10) / 10;
}

/** Weekly price points for a listing over ~7 months. Last point = current price. */
export function priceHistory(product, market, platform, days = 215) {
  const cur = product.listings[market]?.[platform];
  if (cur == null) return [];
  const currency = MARKETS[market].currency;
  const seed = hashSeed(product.id + market + platform) * Math.PI * 2;
  const now = Date.now();
  const n = Math.round(days / 7);
  const raw = [];
  for (let i = 0; i <= n; i++) {
    const t = now - (n - i) * 7 * DAY;
    let f = 1 + 0.05 * Math.sin(i * 0.8 + seed) + 0.03 * Math.sin(i * 0.31 + seed * 2);
    if (isNearSaleEvent(t)) f *= 1 - product.dip;
    raw.push({ t, f });
  }
  const last = raw[raw.length - 1].f;
  return raw.map(({ t, f }) => ({ t, price: roundPrice((cur * f) / last, currency) }));
}

export function historyStats(points) {
  if (!points.length) return null;
  let low = points[0], high = points[0];
  let sum = 0;
  for (const p of points) {
    if (p.price < low.price) low = p;
    if (p.price > high.price) high = p;
    sum += p.price;
  }
  const current = points[points.length - 1].price;
  return { low, high, avg: sum / points.length, current };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthLabel = (ts) => MONTHS[new Date(ts).getMonth()];

// ── Derived pricing helpers ─────────────────────────────────────────────────

export function bestListing(product, market) {
  const listings = product.listings[market];
  if (!listings) return null;
  let best = null;
  for (const [platform, price] of Object.entries(listings)) {
    if (best == null || price < best.price) best = { platform, price };
  }
  return best;
}

export function toSGD(price, market) {
  return market === 'PH' ? price / FX.SGD_PHP : price;
}

/** Cross-border gap: fraction cheaper in PH vs SG (positive = PH cheaper). */
export function crossBorderGap(product) {
  const sg = bestListing(product, 'SG');
  const ph = bestListing(product, 'PH');
  if (!sg || !ph) return null;
  const phInSGD = ph.price / FX.SGD_PHP;
  return { sg, ph, phInSGD, gap: (sg.price - phInSGD) / sg.price };
}

/** Trend badge for a product in a market, computed from its best listing history. */
export function trendBadge(product, market) {
  const best = bestListing(product, market);
  if (!best) return null;
  const points = priceHistory(product, market, best.platform);
  const s = historyStats(points);
  if (!s) return null;
  if (s.current <= s.low.price * 1.02) return { kind: 'low', label: '↓ At 6M low' };
  const offHigh = (s.high.price - s.current) / s.high.price;
  if (offHigh >= 0.1) return { kind: 'good', label: `↓ ${Math.round(offHigh * 100)}% off high` };
  if (s.current >= s.high.price * 0.96) return { kind: 'high', label: '↑ Near 6M high' };
  return { kind: 'avg', label: '≈ Avg price' };
}

/** Sale-drop expectation for the prediction cards. */
export function expectedDrop(product) {
  const lo = Math.max(0, Math.round((product.dip - 0.04) * 100));
  const hi = Math.round((product.dip + 0.04) * 100);
  const confidence = product.dip >= 0.12 ? 'High' : product.dip >= 0.08 ? 'Medium' : 'Low';
  return { lo, hi, confidence };
}

export function searchProducts(query, { category, market } = {}) {
  const q = (query || '').trim().toLowerCase();
  return PRODUCTS.filter((p) => {
    if (category && p.category !== category) return false;
    if (market && !p.listings[market]) return false;
    if (!q) return true;
    const hay = `${p.name} ${p.brand} ${categoryById(p.category)?.label}`.toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  });
}
