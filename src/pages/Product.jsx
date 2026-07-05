import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import {
  productById, categoryById, bestListing, priceHistory, historyStats,
  PLATFORMS, MARKETS, platformsForMarket, crossBorderGap, expectedDrop, monthLabel,
} from '../data/catalog';
import { fmtMarketPrice, fmtMoney, unitPriceLabel, convert } from '../lib/format';
import { nextEvent } from '../data/events';
import PriceChart from '../components/PriceChart';
import { Badge, Card, StarIcon } from '../components/ui';

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useStore();
  const product = productById(id);
  if (!product) return <div className="p-10 text-center text-muted">Product not found.</div>;

  const market = product.listings[store.market] ? store.market : (product.listings.SG ? 'SG' : 'PH');
  const notInHome = market !== store.market;
  const best = bestListing(product, market);
  const listings = product.listings[market];
  const watched = store.isWatched(product.id, market);
  const xb = crossBorderGap(product);
  const ev = nextEvent(market);
  const drop = expectedDrop(product);
  const points = priceHistory(product, market, best.platform);
  const stats = historyStats(points);
  const aboveLow = stats ? Math.round(((stats.current - stats.low.price) / stats.low.price) * 100) : 0;
  const offHigh = stats ? Math.round(((stats.high.price - stats.current) / stats.high.price) * 100) : 0;
  const unit = unitPriceLabel(product, best.price, market);

  return (
    <div className="mx-auto max-w-[1080px] pb-8">
      {/* breadcrumb */}
      <div className="flex items-center gap-1.5 border-b border-line-soft bg-white px-4 py-3 text-[12px] sm:px-7">
        <Link to="/" className="text-muted hover:text-primary">Home</Link>
        <span className="text-faint">›</span>
        <Link to={`/search?cat=${product.category}`} className="text-muted hover:text-primary">
          {categoryById(product.category)?.label}
        </Link>
        <span className="text-faint">›</span>
        <span className="font-medium text-ink">{product.name}</span>
      </div>

      {notInHome && (
        <div className="mx-4 mt-4 rounded-[10px] bg-amber-soft px-4 py-2.5 text-[12px] font-medium text-amber-deep sm:mx-7">
          Not tracked in {MARKETS[store.market].label} — showing {MARKETS[market].label} prices.
        </div>
      )}

      <div className="flex flex-col gap-5 px-4 py-5 sm:px-7 lg:flex-row">
        {/* left column */}
        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[360px]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-[10px] bg-sand text-[24px]">{product.emoji}</div>
              <div>
                <h1 className="text-[18px] font-bold leading-[1.2] tracking-[-0.3px] text-ink">{product.name}</h1>
                <div className="mt-1 text-[12px] text-muted">
                  {product.brand} · {categoryById(product.category)?.label}{unit ? ` · ${unit}` : ''}
                </div>
                {product.desc && <div className="mt-0.5 text-[12px] text-faint">{product.desc}</div>}
              </div>
            </div>
            <button
              onClick={() => store.toggleWatch(product.id, market)}
              title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
              className={`flex size-9 shrink-0 items-center justify-center rounded-full ${watched ? 'bg-primary-soft' : 'border border-line bg-white'}`}
            >
              <StarIcon size={18} filled={watched} />
            </button>
          </div>

          {/* best price */}
          <Card className="p-4">
            <div className="mb-1 text-[11px] font-medium uppercase tracking-[.06em] text-muted">
              Best price · {MARKETS[market].label}
            </div>
            <div className="text-[30px] font-bold leading-none tracking-[-0.5px] text-ink">
              {fmtMarketPrice(best.price, market)}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[12px] text-muted">{PLATFORMS[best.platform].label} {MARKETS[market].short} · updated 2h ago</span>
              {stats && offHigh >= 10 && <Badge kind="good">↓ {offHigh}% off 6M high</Badge>}
              {stats && offHigh < 10 && stats.current >= stats.high.price * 0.96 && <Badge kind="high">↑ Near 6M high</Badge>}
            </div>
          </Card>

          {/* platform list */}
          <Card className="overflow-hidden">
            <div className="border-b border-line-soft px-4 py-3 text-[12px] font-semibold uppercase tracking-[.07em] text-muted">
              All platforms
            </div>
            {platformsForMarket(market).map((pid, i, arr) => {
              const price = listings[pid];
              const isBest = pid === best.platform;
              const pl = PLATFORMS[pid];
              return (
                <div key={pid} className={`flex items-center justify-between px-4 py-3 ${i < arr.length - 1 ? 'border-b border-line-soft' : ''}`}>
                  <div className="flex items-center gap-2">
                    <div className="size-1.5 rounded-full" style={{ background: price != null ? pl.color : '#D0C8C0' }} />
                    <span className={`text-[13px] ${price != null ? (isBest ? 'font-semibold text-ink' : 'font-medium text-brown') : 'font-medium italic text-fainter'}`}>
                      {pl.label} {pl.id !== 'brand' ? MARKETS[market].short : ''}
                    </span>
                    {isBest && <span className="rounded px-1.5 py-px text-[9px] font-bold text-white" style={{ background: pl.color }}>BEST</span>}
                  </div>
                  {price != null ? (
                    <span className={`text-[14px] ${isBest ? 'font-bold text-ink' : 'font-semibold text-muted'}`}>
                      {fmtMarketPrice(price, market)}
                    </span>
                  ) : (
                    <span className="text-[12px] italic text-fainter">
                      {pid === 'amazon' && market === 'PH' ? 'Not in PH' : 'Not tracked'}
                    </span>
                  )}
                </div>
              );
            })}
          </Card>

          {/* cross-border CTA */}
          {xb ? (
            <div className="rounded-xl border border-[#E8E0D8] bg-gradient-to-br from-[#FEF6EE] to-blue-soft p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5">
                <span className="text-[15px]">🇸🇬</span>
                <span className="text-[11px] text-muted">vs</span>
                <span className="text-[15px]">🇵🇭</span>
                <span className="text-[13px] font-semibold text-ink">
                  {market === 'SG' ? 'Philippines' : 'Singapore'} comparison
                </span>
              </div>
              <div className={`mb-2.5 text-[13px] font-medium ${xb.gap > 0 === (market === 'SG') ? 'text-green' : 'text-muted'}`}>
                {market === 'SG'
                  ? `${fmtMoney(xb.ph.price, 'PHP')} ≈ ${fmtMoney(xb.phInSGD, 'SGD')} · ~${Math.abs(Math.round(xb.gap * 100))}% ${xb.gap > 0 ? 'cheaper' : 'pricier'} (price only)`
                  : `${fmtMoney(xb.sg.price, 'SGD')} ≈ ${fmtMoney(convert(xb.sg.price, 'SG', 'PHP'), 'PHP')} · ~${Math.abs(Math.round(xb.gap * 100))}% ${xb.gap > 0 ? 'pricier' : 'cheaper'} (price only)`}
              </div>
              <button
                onClick={() => navigate(`/product/${product.id}/compare`)}
                className="flex w-full items-center justify-center gap-1.5 rounded-[9px] bg-ink py-2.5 text-[13px] font-semibold text-white hover:bg-ink/85"
              >
                View full comparison
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7H11M11 7L7.5 3.5M11 7L7.5 10.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-sand-soft p-3.5 text-[12px] text-muted">
              <span className="font-semibold text-brown">No cross-border match.</span> This product isn't matched in{' '}
              {product.listings.SG ? 'the Philippines' : 'Singapore'} yet, so no SG–PH comparison is available.
            </div>
          )}
        </div>

        {/* right column */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <PriceChart product={product} market={market} />

          {stats && (
            <div className="grid grid-cols-3 gap-3">
              <Card className="p-4 text-center">
                <div className="mb-1 text-[11px] text-muted">6M Low</div>
                <div className="text-[16px] font-bold text-green sm:text-[18px]">{fmtMarketPrice(stats.low.price, market)}</div>
                <div className="mt-0.5 text-[11px] text-muted">{monthLabel(stats.low.t)} · sale window</div>
              </Card>
              <Card className="border-[1.5px] border-line p-4 text-center">
                <div className="mb-1 text-[11px] text-muted">Current</div>
                <div className="text-[16px] font-bold text-ink sm:text-[18px]">{fmtMarketPrice(stats.current, market)}</div>
                <div className="mt-0.5 text-[11px] text-muted">{aboveLow > 0 ? `+${aboveLow}% above low` : 'at the low'}</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="mb-1 text-[11px] text-muted">6M High</div>
                <div className="text-[16px] font-bold text-primary-deep sm:text-[18px]">{fmtMarketPrice(stats.high.price, market)}</div>
                <div className="mt-0.5 text-[11px] text-muted">{monthLabel(stats.high.t)} peak</div>
              </Card>
            </div>
          )}

          {/* sale prediction */}
          {ev && (
            <Card className="flex items-center gap-3.5 p-4">
              <div className="flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-amber-soft">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="8" stroke="#E59C2A" strokeWidth="1.5" />
                  <path d="M10 6V10.5L12.5 12.5" stroke="#E59C2A" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-ink">
                  Next likely sale: {ev.short} in {ev.daysUntil === 0 ? 'progress today' : `${ev.daysUntil} day${ev.daysUntil === 1 ? '' : 's'}`}
                </div>
                <div className="mt-0.5 text-[12px] text-muted">
                  {drop.confidence === 'Low'
                    ? 'No strong recurring pattern for this product — sale impact uncertain.'
                    : `Historically drops ${drop.lo}–${drop.hi}% on double-day events · ${drop.confidence} confidence`}
                </div>
              </div>
              <Link to="/alerts" className="ml-auto hidden shrink-0 rounded-lg bg-sand px-3 py-1.5 text-[12px] font-semibold text-primary sm:block">
                Set alert
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
