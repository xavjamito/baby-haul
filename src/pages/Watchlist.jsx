import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import {
  productById, bestListing, priceHistory, historyStats, trendBadge,
  MARKETS, PLATFORMS, crossBorderGap, expectedDrop,
} from '../data/catalog';
import { fmtMarketPrice, unitPriceLabel, daysAgo, fmtMoney } from '../lib/format';
import { nextEvent } from '../data/events';
import Sparkline from '../components/Sparkline';
import { Badge, BellIcon, XIcon } from '../components/ui';

function TargetEditor({ item, product, market, current }) {
  const store = useStore();
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(item.target ?? '');
  const cur = MARKETS[market].currency;

  const save = () => {
    const n = Number(val);
    store.setTarget(item.productId, market, n > 0 ? n : null);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-muted">{cur}</span>
        <input
          type="number"
          autoFocus
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          onBlur={save}
          className="w-20 rounded-md border border-primary px-2 py-1 text-[13px] font-bold text-ink outline-none"
        />
      </div>
    );
  }
  return (
    <button onClick={() => { setVal(item.target ?? Math.round(current * 0.9 * 100) / 100); setEditing(true); }} className="text-left">
      <div className="mb-0.5 text-[10px] text-muted">Your target</div>
      <div className="text-[16px] font-bold text-primary">
        {item.target ? fmtMarketPrice(item.target, market) : <span className="text-[13px] font-semibold underline decoration-dashed underline-offset-2">Set target</span>}
      </div>
    </button>
  );
}

function Row({ item }) {
  const store = useStore();
  const navigate = useNavigate();
  const product = productById(item.productId);
  if (!product) return null;
  const market = item.market;
  const best = bestListing(product, market);
  if (!best) return null;
  const points = priceHistory(product, market, best.platform).slice(-10);
  const trend = trendBadge(product, market);
  const drop = expectedDrop(product);
  const ev = nextEvent(market);
  const xb = crossBorderGap(product);
  const unit = unitPriceLabel(product, best.price, market);

  // progress toward target: high → target
  const stats = historyStats(priceHistory(product, market, best.platform));
  let progress = null;
  if (item.target && stats && stats.high.price > item.target) {
    progress = Math.max(0, Math.min(1, (stats.high.price - best.price) / (stats.high.price - item.target)));
  }
  const hitTarget = item.target && best.price <= item.target;
  const away = item.target ? best.price - item.target : null;

  const borderColor =
    hitTarget || trend?.kind === 'low' ? '#3D7A4B'
    : drop.confidence !== 'Low' && best.platform === 'shopee' ? '#E59C2A'
    : '#EDE4DC';
  const sparkColor = trend?.kind === 'high' ? '#E59C2A' : trend?.kind === 'low' || trend?.kind === 'good' ? '#D4714E' : '#4E7DD4';

  return (
    <div
      className="flex cursor-pointer flex-wrap items-center gap-3.5 rounded-xl bg-white p-4 shadow-[0_1px_5px_rgba(0,0,0,.05)] sm:flex-nowrap"
      style={{ borderLeft: `3px solid ${borderColor}` }}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-[9px] bg-sand text-[22px]">{product.emoji}</div>
      <div className="min-w-0 flex-1 basis-48">
        <div className="mb-0.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[14px] font-semibold text-ink">{product.name}</span>
          {hitTarget && <Badge kind="low">🎯 Target hit</Badge>}
          {!hitTarget && trend && <Badge kind={trend.kind} className="!text-[10px]">{trend.label}</Badge>}
          <span className="text-[13px]">{MARKETS[market].flag}</span>
        </div>
        <div className="mb-2.5 text-[12px] text-muted">
          {PLATFORMS[best.platform].label} {MARKETS[market].short}
          {unit ? ` · ${unit}` : ''} · Added {daysAgo(item.addedAt)}
        </div>
        <div className="flex flex-wrap items-center gap-4" onClick={(e) => e.stopPropagation()}>
          <div>
            <div className="mb-0.5 text-[10px] text-muted">Current</div>
            <div className="text-[16px] font-bold text-ink">{fmtMarketPrice(best.price, market)}</div>
          </div>
          <TargetEditor item={item} product={product} market={market} current={best.price} />
          {xb && market === 'SG' && xb.gap > 0.05 && (
            <div>
              <div className="mb-0.5 text-[10px] text-muted">PH price (equiv)</div>
              <div className="text-[16px] font-bold text-green">{fmtMoney(xb.phInSGD, 'SGD')}</div>
            </div>
          )}
          {progress != null && !hitTarget && (
            <div className="w-full max-w-[180px] flex-1 basis-28">
              <div className="mb-1 flex justify-between">
                <span className="text-[10px] text-muted">To target</span>
                <span className="text-[10px] font-semibold text-primary">
                  {fmtMarketPrice(away, market, { compact: true })} away
                </span>
              </div>
              <div className="h-[5px] rounded-full bg-sand">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="hidden sm:block"><Sparkline points={points} color={sparkColor} /></div>
      <div className="flex shrink-0 gap-1.5 sm:flex-col" onClick={(e) => e.stopPropagation()}>
        <button
          title={item.alert ? 'Alerts on' : 'Alerts off'}
          onClick={() => store.toggleItemAlert(item.productId, market)}
          className={`flex size-8 items-center justify-center rounded-lg ${item.alert ? 'bg-amber-soft' : 'bg-sand-soft'}`}
        >
          <BellIcon color={item.alert ? '#E59C2A' : '#B8A898'} filled={item.alert} />
        </button>
        <button
          title="Remove"
          onClick={() => store.removeWatch(item.productId, market)}
          className="flex size-8 items-center justify-center rounded-lg bg-sand-soft hover:bg-primary-soft"
        >
          <XIcon />
        </button>
      </div>
    </div>
  );
}

const SORTS = [
  { key: 'recent', label: 'Recently added' },
  { key: 'drop', label: 'Biggest drop' },
  { key: 'gap', label: 'Cross-border gap' },
  { key: 'name', label: 'Name' },
];

export default function Watchlist() {
  const store = useStore();
  const [sort, setSort] = useState('recent');
  const [marketFilter, setMarketFilter] = useState('all');
  const ev = nextEvent(store.market);

  let items = store.watchlist.filter((w) => productById(w.productId) && (marketFilter === 'all' || w.market === marketFilter));
  const score = {
    drop: (w) => { const t = trendBadge(productById(w.productId), w.market); return t?.kind === 'low' ? -2 : t?.kind === 'good' ? -1 : t?.kind === 'high' ? 1 : 0; },
    gap: (w) => { const g = crossBorderGap(productById(w.productId)); return g ? -Math.abs(g.gap) : 0; },
  };
  items = [...items].sort((a, b) => {
    if (sort === 'recent') return b.addedAt - a.addedAt;
    if (sort === 'name') return productById(a.productId).name.localeCompare(productById(b.productId).name);
    return score[sort](a) - score[sort](b);
  });

  const dropping = items.filter((w) => {
    const t = trendBadge(productById(w.productId), w.market);
    return t?.kind === 'low' || t?.kind === 'good';
  }).length;
  const onSale = items.filter((w) => expectedDrop(productById(w.productId)).confidence !== 'Low').length;

  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-8 sm:px-7">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
        <h1 className="text-[18px] font-bold tracking-[-0.3px] text-ink">My Watchlist</h1>
        <div className="flex flex-wrap gap-4">
          <span className="flex items-center gap-1.5 text-[13px] text-ink">
            <span className="size-2 rounded-full bg-primary" /> <strong>{items.length}</strong>&nbsp;item{items.length === 1 ? '' : 's'} tracked
          </span>
          <span className="flex items-center gap-1.5 text-[13px] text-ink">
            <span className="size-2 rounded-full bg-green" /> <strong>{dropping}</strong>&nbsp;dropping / at low
          </span>
          {ev && (
            <span className="flex items-center gap-1.5 text-[13px] text-ink">
              <span className="size-2 rounded-full bg-amber" /> <strong>{onSale}</strong>&nbsp;may drop on {ev.short}
            </span>
          )}
        </div>
        <div className="ml-auto flex gap-2">
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-brown outline-none">
            {SORTS.map((s) => <option key={s.key} value={s.key}>Sort: {s.label}</option>)}
          </select>
          <select value={marketFilter} onChange={(e) => setMarketFilter(e.target.value)} className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-brown outline-none">
            <option value="all">All markets</option>
            <option value="SG">🇸🇬 Singapore</option>
            <option value="PH">🇵🇭 Philippines</option>
          </select>
        </div>
      </div>

      {ev && onSale > 0 && (
        <div className="mb-4 flex items-center gap-2.5 rounded-[10px] border border-[#F0D898] bg-amber-soft px-4 py-2.5">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
            <circle cx="8" cy="8" r="7" fill="#E59C2A" opacity=".25" />
            <path d="M8 4.5V8.5M8 10.5V11" stroke="#9A6B0E" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="text-[13px] font-medium text-amber-deep">
            {ev.short} in <strong>{ev.daysUntil} day{ev.daysUntil === 1 ? '' : 's'}</strong> — {onSale} of your item{onSale === 1 ? '' : 's'} may drop in price. Consider waiting before buying.
          </span>
          <Link to="/alerts" className="ml-auto shrink-0 text-[12px] font-semibold text-primary">View sale →</Link>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {items.map((w) => <Row key={w.productId + w.market} item={w} />)}
        {!items.length && (
          <div className="rounded-xl border border-dashed border-line bg-white p-12 text-center">
            <div className="mb-2 text-[32px]">🤍</div>
            <div className="text-[15px] font-semibold text-ink">Your watchlist is empty</div>
            <div className="mx-auto mt-1 max-w-[380px] text-[13px] text-muted">
              Save products to track their prices, set a target, and get notified before the next sale.
            </div>
            <Link to="/search" className="mt-4 inline-block rounded-xl bg-primary px-5 py-2.5 text-[13px] font-bold text-white">
              Browse products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
