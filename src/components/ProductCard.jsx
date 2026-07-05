import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { PLATFORMS, bestListing, trendBadge, crossBorderGap, categoryById } from '../data/catalog';
import { fmtMarketPrice, unitPriceLabel } from '../lib/format';
import { Badge } from './ui';

const CAT_BG = { diapers: 'bg-sand', formula: 'bg-sand', wipes: 'bg-green-soft', bath: 'bg-sand', strollers: 'bg-cream', carseats: 'bg-blue-soft', sleep: 'bg-blue-soft', nursing: 'bg-amber-soft/60' };

export function WatchButton({ product, market, size = 'md' }) {
  const store = useStore();
  const watched = store.isWatched(product.id, market);
  const cls = size === 'sm' ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-[7px] text-[12px]';
  return (
    <button
      onClick={(e) => { e.stopPropagation(); store.toggleWatch(product.id, market); }}
      className={`shrink-0 rounded-lg font-semibold ${cls} ${
        watched ? 'bg-primary-soft text-primary' : 'bg-ink text-white hover:bg-ink/85'
      }`}
    >
      {watched ? '✓ Watching' : '+ Watchlist'}
    </button>
  );
}

export default function ProductCard({ product, market }) {
  const navigate = useNavigate();
  const best = bestListing(product, market);
  if (!best) return null;
  const trend = trendBadge(product, market);
  const xb = crossBorderGap(product);
  const listings = Object.entries(product.listings[market]).sort((a, b) => a[1] - b[1]);
  const unit = unitPriceLabel(product, best.price, market);

  return (
    <div
      onClick={() => navigate(`/product/${product.id}`)}
      className="cursor-pointer rounded-xl bg-white p-4 shadow-[0_1px_5px_rgba(0,0,0,.05)] transition-shadow hover:shadow-[0_2px_12px_rgba(0,0,0,.09)]"
    >
      <div className="flex items-start gap-3.5">
        <div className={`flex size-14 shrink-0 items-center justify-center rounded-[10px] text-[26px] ${CAT_BG[product.category] || 'bg-sand'}`}>
          {product.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-semibold text-ink">{product.name}</div>
          <div className="mt-0.5 text-[12px] text-muted">
            {product.brand} · {categoryById(product.category)?.label}
            {unit ? ` · ${unit}` : ''}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {listings.map(([platform, price], i) => (
              <span
                key={platform}
                className={`rounded-[5px] px-2 py-[3px] text-[11px] ${
                  i === 0 ? 'bg-primary-soft font-semibold text-primary' : 'bg-sand-soft font-medium text-muted'
                }`}
              >
                {PLATFORMS[platform].label} {fmtMarketPrice(price, market, { compact: true })}{i === 0 ? ' ✓' : ''}
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="text-right">
            <div className="text-[19px] font-bold tracking-[-0.3px] text-ink">{fmtMarketPrice(best.price, market)}</div>
            <div className="mt-0.5 text-[11px] text-muted">best price</div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {trend && <Badge kind={trend.kind}>{trend.label}</Badge>}
            {xb && xb.gap > 0.05 && market === 'SG' && (
              <Badge kind="blue">🇵🇭 ~{Math.round(xb.gap * 100)}% cheaper</Badge>
            )}
            {xb && xb.gap < -0.05 && market === 'PH' && (
              <Badge kind="blue">🇸🇬 ~{Math.round(-xb.gap * 100)}% cheaper</Badge>
            )}
          </div>
          <WatchButton product={product} market={market} size="sm" />
        </div>
      </div>
    </div>
  );
}
