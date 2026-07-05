import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import {
  PRODUCTS, productById, bestListing, categoryById, trendBadge, expectedDrop,
  crossBorderGap, MARKETS, PLATFORMS, FX,
} from '../data/catalog';
import { fmtMoney, fmtMarketPrice } from '../lib/format';
import { nextEvent } from '../data/events';
import { Card, SectionLabel, Badge } from '../components/ui';

// priority category → flagship product
const PRIORITY_OPTIONS = [
  { cat: 'strollers', emoji: '🚼', label: 'Stroller', productId: 'joie-mytrax-flex' },
  { cat: 'carseats', emoji: '💺', label: 'Car seat', productId: 'joie-spin-360' },
  { cat: 'diapers', emoji: '🧷', label: 'Diapers', productId: 'pampers-bd-m80' },
  { cat: 'formula', emoji: '🍼', label: 'Formula', productId: 'friso-gold-2-900' },
  { cat: 'bath', emoji: '🛁', label: 'Baby bath', productId: 'richell-bath-tub' },
  { cat: 'sleep', emoji: '🛏️', label: 'Baby cot', productId: 'boori-cot' },
];

// essentials pool used to fill remaining budget, in priority order
const ESSENTIALS = [
  { productId: 'pampers-bd-m80', qty: 3, note: '3-month supply', cat: 'diapers' },
  { productId: 'friso-gold-1-900', qty: 2, note: '2-month starter', cat: 'formula' },
  { productId: 'mamypoko-wipes-90x4', qty: 1, note: '4-pack bundle', cat: 'wipes' },
  { productId: 'richell-bath-tub', qty: 1, note: 'newborn to 6M', cat: 'bath' },
  { productId: 'nursing-set', qty: 1, note: 'bundled', cat: 'nursing' },
  { productId: 'pigeon-wipes-80x6', qty: 1, note: '6-pack bundle', cat: 'wipes' },
];

const OPTIONAL_CATS = ['wipes', 'nursing', 'bath', 'sleep', 'carseats'];
const QUICK = [500, 1000, 1500, 3000];

function priceInSGD(product, market) {
  const best = bestListing(product, market);
  if (!best) return null;
  return market === 'PH' ? best.price / FX.SGD_PHP : best.price;
}

/** Core allocation: priority item first, then essentials while budget lasts.
 *  Uses the PH listing when it's meaningfully cheaper (>10%). */
function buildList({ budgetSGD, priority, include }) {
  const items = [];
  let spent = 0;

  const addItem = (productId, qty, note, isPriority) => {
    const product = productById(productId);
    if (!product?.listings.SG) return false;
    const sg = priceInSGD(product, 'SG');
    const xb = crossBorderGap(product);
    const usePH = xb && xb.gap > 0.1;
    const unitCost = usePH ? xb.phInSGD : sg;
    const cost = unitCost * qty;
    if (!isPriority && spent + cost > budgetSGD) return false;
    spent += cost;
    items.push({
      product, qty, note, isPriority,
      market: usePH ? 'PH' : 'SG',
      costSGD: cost,
      sgCostSGD: sg * qty,
      savedSGD: usePH ? (sg - xb.phInSGD) * qty : 0,
    });
    return true;
  };

  const prio = PRIORITY_OPTIONS.find((p) => p.cat === priority);
  if (prio) addItem(prio.productId, 1, null, true);

  for (const e of ESSENTIALS) {
    if (items.some((i) => i.product.id === e.productId)) continue;
    if (e.cat === priority) continue;
    const isCore = ['diapers', 'formula'].includes(e.cat);
    if (!isCore && !include.includes(e.cat)) continue;
    addItem(e.productId, e.qty, e.note, false);
  }

  const phSavings = items.reduce((s, i) => s + i.savedSGD, 0);
  return { items, spent, remaining: budgetSGD - spent, phSavings };
}

function Donut({ priority, others, budget }) {
  const R = 50, C = 2 * Math.PI * R;
  const fPrio = Math.min(1, priority / budget);
  const fOther = Math.min(1 - fPrio, others / budget);
  return (
    <svg viewBox="0 0 120 120" width="120" className="mx-auto block">
      <circle cx="60" cy="60" r={R} fill="none" stroke="#F0E8E0" strokeWidth="12" />
      <circle cx="60" cy="60" r={R} fill="none" stroke="#D4714E" strokeWidth="12"
        strokeDasharray={`${fPrio * C} ${C}`} transform="rotate(-90 60 60)" />
      <circle cx="60" cy="60" r={R} fill="none" stroke="#9C8878" strokeWidth="12"
        strokeDasharray={`${fOther * C} ${C}`} strokeDashoffset={-fPrio * C} transform="rotate(-90 60 60)" />
      <text x="60" y="56" textAnchor="middle" fontSize="16" fontWeight="700" fill="#261E16">
        {fmtMoney(priority + others, 'SGD', { compact: true })}
      </text>
      <text x="60" y="74" textAnchor="middle" fontSize="10" fill="#9C8878">
        of {fmtMoney(budget, 'SGD', { compact: true })}
      </text>
    </svg>
  );
}

export default function Budget() {
  const store = useStore();
  const navigate = useNavigate();
  const [budget, setBudget] = useState(1500);
  const [currency, setCurrency] = useState(store.market === 'PH' ? 'PHP' : 'SGD');
  const [priority, setPriority] = useState('strollers');
  const [include, setInclude] = useState(['wipes', 'nursing']);
  const [built, setBuilt] = useState(false);

  const budgetSGD = currency === 'PHP' ? budget / FX.SGD_PHP : budget;
  const result = useMemo(
    () => buildList({ budgetSGD, priority, include }),
    [budgetSGD, priority, include],
  );
  const ev = nextEvent(store.market);
  const toggleInclude = (c) =>
    setInclude((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));

  const showMoney = (sgd) =>
    currency === 'PHP' ? fmtMoney(sgd * FX.SGD_PHP, 'PHP') : fmtMoney(sgd, 'SGD');

  const addAllToWatchlist = () => {
    for (const i of result.items) store.addWatch(i.product.id, i.market);
    navigate('/watchlist');
  };

  const prioItem = result.items.find((i) => i.isPriority);
  const otherItems = result.items.filter((i) => !i.isPriority);
  const overBudget = prioItem && prioItem.costSGD > budgetSGD;

  // ── input form ──────────────────────────────────────────────────────────
  if (!built) {
    return (
      <div className="mx-auto flex max-w-[1080px] flex-col gap-8 px-4 py-6 sm:px-7 lg:flex-row">
        <div className="flex w-full flex-col gap-7 lg:w-[480px]">
          <div>
            <h1 className="text-[24px] font-bold leading-[1.2] tracking-[-0.4px] text-ink">Budget Builder</h1>
            <p className="mt-1.5 text-[14px] text-muted">
              Tell us your total spend and what matters most — we'll fill in the rest at today's best prices.
            </p>
          </div>

          {/* budget input */}
          <div>
            <label className="mb-2 block text-[13px] font-semibold text-ink">Total budget</label>
            <div className="flex overflow-hidden rounded-xl border-[1.5px] border-primary bg-white shadow-[0_4px_14px_rgba(212,113,78,.1)]">
              <div className="flex flex-col border-r border-line">
                {['SGD', 'PHP'].map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      if (c !== currency) setBudget(Math.round(c === 'PHP' ? budget * FX.SGD_PHP : budget / FX.SGD_PHP));
                      setCurrency(c);
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-2.5 ${currency === c ? 'bg-primary' : 'bg-white'}`}
                  >
                    <span className="text-[13px]">{c === 'SGD' ? '🇸🇬' : '🇵🇭'}</span>
                    <span className={`text-[12px] font-bold ${currency === c ? 'text-white' : 'text-muted'}`}>{c}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-1 items-center px-4">
                <span className="mr-1 text-[22px] text-faint">{currency === 'PHP' ? '₱' : '$'}</span>
                <input
                  type="number"
                  value={budget}
                  min={0}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full bg-transparent py-3 text-[28px] font-bold tracking-[-0.5px] text-ink outline-none"
                />
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK.map((q) => {
                const v = currency === 'PHP' ? Math.round(q * FX.SGD_PHP / 100) * 100 : q;
                const on = Math.abs(budget - v) < 1;
                return (
                  <button
                    key={q}
                    onClick={() => setBudget(v)}
                    className={`rounded-full border px-3.5 py-1.5 text-[12px] ${
                      on ? 'border-primary bg-primary font-semibold text-white' : 'border-line bg-white font-medium text-brown'
                    }`}
                  >
                    {currency === 'PHP' ? `₱${v.toLocaleString()}` : `SGD ${v.toLocaleString()}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* priority item */}
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-ink">Priority item</label>
            <div className="mb-2.5 text-[12px] text-muted">
              This item gets the best available option first. Remaining budget fills everything else.
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PRIORITY_OPTIONS.map((o) => {
                const on = priority === o.cat;
                const from = categoryById(o.cat)?.from;
                return (
                  <button
                    key={o.cat}
                    onClick={() => setPriority(o.cat)}
                    className={`flex items-center gap-2.5 rounded-xl p-3.5 text-left ${
                      on ? 'border-2 border-ink bg-ink' : 'border-[1.5px] border-line bg-white'
                    }`}
                  >
                    <span className="text-[22px]">{o.emoji}</span>
                    <div>
                      <div className={`text-[13px] font-semibold ${on ? 'text-white' : 'text-ink'}`}>{o.label}</div>
                      <div className={`mt-px text-[11px] ${on ? 'text-white/55' : 'text-muted'}`}>From SGD {from}</div>
                    </div>
                    {on && (
                      <div className="ml-auto flex size-4 items-center justify-center rounded-full bg-primary">
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                          <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* include */}
          <div>
            <label className="mb-1 block text-[13px] font-semibold text-ink">Also include in the list</label>
            <div className="mb-2.5 text-[12px] text-muted">Diapers & formula are always included — we'll add these too if budget allows</div>
            <div className="flex flex-wrap gap-[7px]">
              {OPTIONAL_CATS.filter((c) => c !== priority).map((c) => {
                const on = include.includes(c);
                const cat = categoryById(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggleInclude(c)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${
                      on ? 'border-[1.5px] border-green-line bg-green-soft' : 'border-[1.5px] border-line bg-white'
                    }`}
                  >
                    {on && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L4.5 8.5L10 3" stroke="#3D7A4B" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    <span className={`text-[12px] font-medium ${on ? 'text-green' : 'text-muted'}`}>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setBuilt(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-[15px] text-[15px] font-bold text-white hover:bg-primary-deep"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 9H16M9 2L16 9L9 16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Build my list
          </button>
        </div>

        {/* how it works */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 lg:border-l lg:border-line lg:pl-8">
          <SectionLabel className="mb-1 mt-1">How it works</SectionLabel>
          {[
            ['1', '#D4714E', 'Priority item gets the best pick', 'We find the best-value option for your priority item across Shopee, Lazada, Amazon, and brand stores — at the current lowest price.'],
            ['2', '#E8972A', 'Remaining budget fills the essentials', 'After the priority item, we fill your list with other essentials at their best current prices — diapers, wipes, formula, and more.'],
            ['3', '#4E7DD4', 'Cross-border savings highlighted', 'Where a Philippines price would stretch your budget further, we flag it — so you can decide whether to buy SG or PH.'],
            ['4', '#3D7A4B', 'Save items to your watchlist', 'Any item in the list can be added to your watchlist so you get notified if the price drops before your next purchase.'],
          ].map(([n, color, title, body]) => (
            <Card key={n} className="flex items-start gap-3.5 p-4">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-[10px]" style={{ background: color }}>
                <span className="text-[14px] font-bold text-white">{n}</span>
              </div>
              <div>
                <div className="text-[14px] font-semibold text-ink">{title}</div>
                <div className="mt-1 text-[12px] leading-[1.5] text-muted">{body}</div>
              </div>
            </Card>
          ))}
          {ev && (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-soft px-4 py-3.5">
              <span className="mt-px shrink-0 text-[15px]">💡</span>
              <div className="text-[12px] leading-[1.5] text-amber-deep">
                <strong>Timing tip:</strong> {ev.short} is in {ev.daysUntil} day{ev.daysUntil === 1 ? '' : 's'}. Building your
                list now means we can show you projected sale prices alongside today's prices.
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── results view ──────────────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-[1080px] pb-8">
      {/* subheader */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line bg-white px-4 py-3.5 sm:px-7">
        <span className="flex items-center gap-[7px] text-[13px] font-medium text-ink">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M4 8L6.5 10.5L12 5" stroke="#3D7A4B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {showMoney(budgetSGD)} budget
        </span>
        <div className="hidden h-4 w-px bg-line sm:block" />
        <span className="flex items-center gap-[7px] text-[13px] font-medium text-ink">
          <span className="text-[14px]">{PRIORITY_OPTIONS.find((p) => p.cat === priority)?.emoji}</span>
          Priority: {PRIORITY_OPTIONS.find((p) => p.cat === priority)?.label}
        </span>
        <div className="hidden h-4 w-px bg-line sm:block" />
        <span className="text-[13px] text-muted">{result.items.length} items found</span>
        <div className="flex-1" />
        <button
          onClick={() => setBuilt(false)}
          className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[12px] font-medium text-brown"
        >
          ✎ Edit inputs
        </button>
        <button
          onClick={addAllToWatchlist}
          className="rounded-full bg-primary px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-primary-deep"
        >
          ★ Save all to watchlist
        </button>
      </div>

      <div className="flex flex-col gap-6 px-4 py-5 sm:px-7 lg:flex-row">
        {/* items */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <div className="flex items-center gap-[7px]">
            <div className="size-2.5 rounded-full bg-primary" />
            <span className="text-[12px] font-semibold uppercase tracking-[.07em] text-primary">Priority item</span>
          </div>

          {prioItem ? (
            <div className="rounded-[14px] border-2 border-primary bg-white p-4 shadow-[0_2px_12px_rgba(212,113,78,.12)] sm:p-[18px]">
              <div className="flex items-start gap-3.5">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-[10px] bg-cream text-[28px]">{prioItem.product.emoji}</div>
                <div className="min-w-0 flex-1">
                  <div className="mb-0.5 flex flex-wrap items-center gap-2">
                    <Link to={`/product/${prioItem.product.id}`} className="text-[15px] font-bold text-ink hover:text-primary">
                      {prioItem.product.name}
                    </Link>
                    <Badge kind="primary">Priority</Badge>
                  </div>
                  <div className="mb-2.5 text-[12px] text-muted">{prioItem.product.desc}</div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div>
                      <div className="text-[22px] font-bold leading-none tracking-[-0.4px] text-ink">{showMoney(prioItem.costSGD)}</div>
                      <div className="mt-0.5 text-[11px] text-muted">
                        on {PLATFORMS[bestListing(prioItem.product, prioItem.market).platform].label} {MARKETS[prioItem.market].short} · best price
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      {trendBadge(prioItem.product, prioItem.market) && (
                        <Badge kind={trendBadge(prioItem.product, prioItem.market).kind}>
                          {trendBadge(prioItem.product, prioItem.market).label}
                        </Badge>
                      )}
                      {ev && expectedDrop(prioItem.product).confidence !== 'Low' && (
                        <Badge kind="high">{ev.key} sale may drop further</Badge>
                      )}
                    </div>
                    <div className="ml-auto flex flex-col items-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1.5">
                        {Object.entries(prioItem.product.listings[prioItem.market])
                          .filter(([pf]) => pf !== bestListing(prioItem.product, prioItem.market).platform)
                          .slice(0, 2)
                          .map(([pf, price]) => (
                            <div key={pf} className="rounded-lg bg-sand-soft px-2.5 py-1.5 text-center">
                              <div className="text-[10px] text-muted">{PLATFORMS[pf].label}</div>
                              <div className="text-[12px] font-semibold text-brown">{fmtMarketPrice(price, prioItem.market, { compact: true })}</div>
                            </div>
                          ))}
                      </div>
                      <button
                        onClick={() => store.addWatch(prioItem.product.id, prioItem.market)}
                        className="rounded-lg bg-ink px-3.5 py-[7px] text-[12px] font-semibold text-white"
                      >
                        {store.isWatched(prioItem.product.id, prioItem.market) ? '✓ Watching' : '+ Watchlist'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              {overBudget && (
                <div className="mt-3 rounded-lg bg-amber-soft px-3 py-2 text-[12px] font-medium text-amber-deep">
                  Heads up — this priority item alone exceeds your budget. Consider raising the budget or waiting for {ev?.short}.
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-white p-6 text-[13px] text-muted">
              No priority pick available for this category yet.
            </div>
          )}

          {otherItems.length > 0 && (
            <div className="mt-1.5 flex items-center gap-[7px]">
              <div className="size-2.5 rounded-full bg-muted" />
              <span className="text-[12px] font-semibold uppercase tracking-[.07em] text-muted">
                Fills remaining {showMoney(Math.max(0, budgetSGD - (prioItem?.costSGD || 0)))}
              </span>
            </div>
          )}

          {otherItems.map((i) => {
            const best = bestListing(i.product, i.market);
            const trend = trendBadge(i.product, i.market);
            return (
              <div
                key={i.product.id}
                className={`flex items-center gap-3 rounded-xl bg-white px-4 py-3.5 shadow-[0_1px_5px_rgba(0,0,0,.05)] ${i.market === 'PH' ? 'border border-green-line' : ''}`}
              >
                <div className={`flex size-[42px] shrink-0 items-center justify-center rounded-lg text-[20px] ${i.market === 'PH' ? 'bg-green-soft' : 'bg-sand'}`}>
                  {i.product.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/product/${i.product.id}`} className="text-[13px] font-semibold text-ink hover:text-primary">
                    {i.product.name}{i.qty > 1 ? ` × ${i.qty}` : ''}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                    {categoryById(i.product.category)?.label}
                    {i.note ? ` · ${i.note}` : ''} · on {PLATFORMS[best.platform].label} {MARKETS[i.market].short}
                    {i.market === 'PH' && (
                      <span className="rounded bg-green-soft px-1.5 py-px text-[10px] font-semibold text-green">
                        PH {Math.round((i.savedSGD / i.sgCostSGD) * 100)}% cheaper
                      </span>
                    )}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className={`text-[15px] font-bold ${i.market === 'PH' ? 'text-green' : 'text-ink'}`}>{showMoney(i.costSGD)}</div>
                  <div className="mt-0.5 text-[10px] text-muted">
                    {i.market === 'PH'
                      ? `via PH · SG is ${showMoney(i.sgCostSGD)}`
                      : trend?.kind === 'low' ? 'At 6M low' : trend?.kind === 'good' ? trend.label.replace('↓ ', '↓ ') : 'Avg price'}
                  </div>
                </div>
                <button
                  onClick={() => store.addWatch(i.product.id, i.market)}
                  className="shrink-0 rounded-[7px] bg-sand-soft px-2.5 py-1.5 text-[11px] font-medium text-brown hover:bg-primary-soft"
                >
                  {store.isWatched(i.product.id, i.market) ? '✓' : '+ Watch'}
                </button>
              </div>
            );
          })}
        </div>

        {/* summary */}
        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[300px] lg:border-l lg:border-line lg:pl-5">
          <div className="text-[13px] font-semibold text-ink">Budget summary</div>
          <Card className="p-[18px] text-center">
            <Donut priority={prioItem?.costSGD || 0} others={result.spent - (prioItem?.costSGD || 0)} budget={budgetSGD} />
            <div className="mt-3.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[12px] text-brown">
                  <span className="size-2.5 rounded-[3px] bg-primary" /> Priority item
                </span>
                <span className="text-[12px] font-semibold text-ink">{showMoney(prioItem?.costSGD || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[12px] text-brown">
                  <span className="size-2.5 rounded-[3px] bg-muted" /> Other items
                </span>
                <span className="text-[12px] font-semibold text-ink">{showMoney(result.spent - (prioItem?.costSGD || 0))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[12px] text-brown">
                  <span className="size-2.5 rounded-[3px] bg-line" /> Remaining
                </span>
                <span className={`text-[12px] font-semibold ${result.remaining >= 0 ? 'text-green' : 'text-primary-deep'}`}>
                  {showMoney(result.remaining)}
                </span>
              </div>
            </div>
          </Card>

          {result.phSavings > 0.5 && (
            <div className="rounded-xl bg-green-soft p-3.5">
              <div className="mb-1 text-[12px] font-semibold text-green">PH savings applied</div>
              <div className="text-[18px] font-bold text-ink">{showMoney(result.phSavings)} saved</div>
              <div className="mt-1 text-[11px] text-green-mid">
                by buying {result.items.filter((i) => i.market === 'PH').map((i) => categoryById(i.product.category)?.label.toLowerCase()).join(', ')} from the Philippines instead of SG · price-level only, before shipping
              </div>
            </div>
          )}

          {ev && prioItem && expectedDrop(prioItem.product).confidence !== 'Low' && (
            <div className="rounded-xl bg-amber-soft p-3.5">
              <div className="mb-1 text-[12px] font-semibold text-amber-deep">{ev.key} sale timing</div>
              <div className="text-[12px] leading-[1.5] text-amber-deep">
                Wait {ev.daysUntil} day{ev.daysUntil === 1 ? '' : 's'} to buy: your {PRIORITY_OPTIONS.find((p) => p.cat === priority)?.label.toLowerCase()} may drop{' '}
                <strong>{expectedDrop(prioItem.product).lo}–{expectedDrop(prioItem.product).hi}%</strong>, saving you another{' '}
                {showMoney(prioItem.costSGD * expectedDrop(prioItem.product).lo / 100)}–{showMoney(prioItem.costSGD * expectedDrop(prioItem.product).hi / 100)}.
              </div>
            </div>
          )}

          <button onClick={addAllToWatchlist} className="w-full rounded-xl bg-ink py-3 text-[14px] font-bold text-white hover:bg-ink/85">
            Save full list to watchlist
          </button>
          <button
            onClick={() => { navigator.clipboard?.writeText(window.location.href); }}
            className="w-full rounded-xl border-[1.5px] border-primary py-[11px] text-[13px] font-semibold text-primary"
          >
            Share this list
          </button>
        </div>
      </div>
    </div>
  );
}
