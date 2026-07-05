// ── Per-market sale calendar (deterministic, computed from today) ───────────

const DAY = 86400000;

const EVENT_DEFS = [
  { key: '6.6', month: 6, day: 6, name: 'Shopee 6.6 Mega Sale', short: 'Shopee 6.6', markets: ['SG', 'PH'], typical: [10, 18], blurb: 'Historically best for diapers, formula, wipes.', big: true },
  { key: '7.7', month: 7, day: 7, name: 'Shopee 7.7', short: 'Shopee 7.7', markets: ['SG', 'PH'], typical: [8, 14], blurb: 'Typically 8–14% off. Good for formula & gear.' },
  { key: '8.8', month: 8, day: 8, name: 'Shopee 8.8', short: 'Shopee 8.8', markets: ['SG', 'PH'], typical: [8, 15], blurb: 'Mid-year. Good across all baby categories.' },
  { key: '9.9', month: 9, day: 9, name: 'Shopee 9.9', short: 'Shopee 9.9', markets: ['SG', 'PH'], typical: [10, 20], blurb: 'Strong for strollers & gear. 10–20% typical.' },
  { key: '10.10', month: 10, day: 10, name: 'Lazada 10.10', short: 'Lazada 10.10', markets: ['SG', 'PH'], typical: [10, 18], blurb: 'Lazada-led. Good for formula & big-ticket gear.' },
  { key: '11.11', month: 11, day: 11, name: '11.11 Mega Sale', short: '11.11', markets: ['SG', 'PH'], typical: [20, 35], blurb: 'Biggest of the year. Expect 20–35% off all categories.', big: true },
  { key: '12.12', month: 12, day: 12, name: '12.12 Year-End Sale', short: '12.12', markets: ['SG', 'PH'], typical: [15, 30], blurb: 'All platforms · historically largest discounts of the year.' },
];

function nextOccurrence(month, day, now) {
  const y = now.getFullYear();
  let d = new Date(y, month - 1, day);
  if (d.getTime() < now.getTime() - DAY) d = new Date(y + 1, month - 1, day);
  return d;
}

/** Upcoming sale events sorted by proximity. `daysUntil` is computed from today. */
export function upcomingEvents(now = new Date()) {
  const events = EVENT_DEFS.map((e) => {
    const date = nextOccurrence(e.month, e.day, now);
    const daysUntil = Math.max(0, Math.ceil((date.getTime() - now.getTime()) / DAY));
    return { ...e, date, daysUntil };
  });
  // PH payday sale (per-market calendar, PRD §5.4)
  const payday = (() => {
    const d = now.getDate();
    const y = now.getFullYear(), m = now.getMonth();
    const next = d < 15 ? new Date(y, m, 15) : d < 30 ? new Date(y, m, 30) : new Date(y, m + 1, 15);
    return {
      key: 'payday', name: 'Payday Sale', short: 'Payday', markets: ['PH'],
      typical: [5, 10], blurb: 'Twice monthly on Shopee & Lazada PH. Smaller, consumables-focused.',
      date: next, daysUntil: Math.max(0, Math.ceil((next.getTime() - now.getTime()) / DAY)),
    };
  })();
  return [...events, payday].sort((a, b) => a.daysUntil - b.daysUntil);
}

export function nextEvent(market, now = new Date()) {
  return upcomingEvents(now).find((e) => e.markets.includes(market));
}

export const eventDateLabel = (date) =>
  date.toLocaleDateString('en-SG', { month: 'short', day: 'numeric' });
