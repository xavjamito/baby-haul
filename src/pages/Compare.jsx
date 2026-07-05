import { Link, useParams } from 'react-router-dom';
import { useStore } from '../store';
import {
  productById, categoryById, bestListing, platformsForMarket,
  PLATFORMS, MARKETS, FX,
} from '../data/catalog';
import { fmtMoney, convert, unitPriceLabel } from '../lib/format';
import { WatchButton } from '../components/ProductCard';

const CURRENCIES = ['SGD', 'PHP', 'USD'];

function MarketColumn({ product, market, compareCurrency, cheaper }) {
  const m = MARKETS[market];
  const best = bestListing(product, market);
  const listings = product.listings[market] || {};
  return (
    <div className={`rounded-[14px] bg-white p-5 shadow-[0_1px_6px_rgba(0,0,0,.06)] ${cheaper ? 'border-[1.5px] border-green-line' : ''}`}>
      <div className="mb-4 flex items-center gap-2">
        <span className="text-[22px]">{m.flag}</span>
        <span className="text-[16px] font-bold text-ink">{m.label}</span>
        <div className="ml-auto"><WatchButton product={product} market={market} size="sm" /></div>
      </div>
      {best ? (
        <>
          <div className="mb-1 text-[12px] font-medium text-muted">Best available price</div>
          <div className="text-[30px] font-bold leading-none tracking-[-0.8px] text-ink sm:text-[36px]">
            {fmtMoney(best.price, m.currency)}
          </div>
          <div className={`mb-4 mt-1 text-[13px] ${cheaper ? 'font-semibold text-green' : 'text-muted'}`}>
            ≈ {fmtMoney(convert(best.price, market, compareCurrency), compareCurrency)} at today's rate
            {cheaper ? ' · cheaper' : ''}
          </div>
          <div className="border-t border-line-soft">
            {platformsForMarket(market).map((pid) => {
              const price = listings[pid];
              const isBest = best && pid === best.platform;
              const pl = PLATFORMS[pid];
              return (
                <div key={pid} className="flex items-center justify-between border-b border-line-soft py-[11px] last:border-0">
                  <div className="flex items-center gap-[7px]">
                    <div className="size-2 rounded-full" style={{ background: price != null ? pl.color : '#D0C8C0' }} />
                    <span className={`text-[13px] ${price != null ? (isBest ? 'font-semibold text-ink' : 'font-medium text-brown') : 'font-medium italic text-fainter'}`}>
                      {pl.label} {pl.id !== 'brand' ? m.short : ''}
                    </span>
                  </div>
                  {price != null ? (
                    <div className="flex items-center gap-2">
                      <span className={`text-[14px] ${isBest ? 'font-bold text-ink' : 'font-semibold text-muted'}`}>
                        {fmtMoney(price, m.currency)}
                      </span>
                      {isBest && <span className="rounded bg-primary px-1.5 py-px text-[9px] font-bold text-white">BEST</span>}
                    </div>
                  ) : (
                    <span className="text-[12px] italic text-fainter">
                      {pid === 'amazon' && market === 'PH' ? 'Not in PH' : 'Not tracked'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-sand-soft p-4 text-[13px] text-muted">
          Not matched in {m.label} — no equivalent listing has been curated for this market yet.
        </div>
      )}
    </div>
  );
}

export default function Compare() {
  const { id } = useParams();
  const store = useStore();
  const product = productById(id);
  if (!product) return <div className="p-10 text-center text-muted">Product not found.</div>;

  const currency = store.compareCurrency;
  const sg = bestListing(product, 'SG');
  const ph = bestListing(product, 'PH');
  const matched = !!(sg && ph);
  const sgConv = sg ? convert(sg.price, 'SG', currency) : null;
  const phConv = ph ? convert(ph.price, 'PH', currency) : null;
  const gap = matched ? (sgConv - phConv) / sgConv : null;
  const phCheaper = matched && gap > 0.02;
  const sgCheaper = matched && gap < -0.02;
  const unit = sg ? unitPriceLabel(product, sg.price, 'SG') : null;

  return (
    <div className="mx-auto max-w-[1080px] pb-8">
      {/* subheader */}
      <div className="flex flex-col gap-3 border-b border-line bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:px-7">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Link to={`/product/${product.id}`} className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M10 3L5 8L10 13" stroke="#5C4A3A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sand text-[18px]">{product.emoji}</div>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-semibold text-ink">{product.name}</div>
            <div className="mt-0.5 flex items-center gap-1.5">
              {matched ? (
                <span className="rounded bg-green-soft px-1.5 py-px text-[11px] font-semibold text-green">✓ Matched in both markets</span>
              ) : (
                <span className="rounded bg-amber-soft px-1.5 py-px text-[11px] font-semibold text-amber-deep">Only matched in one market</span>
              )}
              <span className="text-[11px] text-muted">
                {categoryById(product.category)?.label}{unit ? ` · ${unit}` : ''}
              </span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-[13px] font-medium text-muted">Compare in</span>
          <div className="flex gap-px rounded-[9px] bg-sand p-[3px]">
            {CURRENCIES.map((c) => (
              <button
                key={c}
                onClick={() => store.setCompareCurrency(c)}
                className={`rounded-md px-3.5 py-1.5 text-[13px] ${
                  currency === c ? 'bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(0,0,0,.08)]' : 'font-medium text-muted'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 px-4 py-6 sm:px-7 lg:grid-cols-[1fr_auto_1fr]">
        <MarketColumn product={product} market="SG" compareCurrency={currency} cheaper={sgCheaper} />

        <div className="flex flex-col items-center gap-3 lg:pt-14">
          <div className="hidden h-12 w-px bg-gradient-to-b from-transparent to-line lg:block" />
          {matched ? (
            <div className={`min-w-[140px] rounded-[14px] border-[1.5px] px-4 py-3.5 text-center ${
              phCheaper || sgCheaper ? 'border-green-line bg-green-soft' : 'border-line bg-sand-soft'
            }`}>
              <div className={`text-[22px] font-bold leading-none ${phCheaper || sgCheaper ? 'text-green' : 'text-muted'}`}>
                ~{Math.abs(Math.round(gap * 100))}%
              </div>
              <div className={`mt-1 text-[12px] font-medium ${phCheaper || sgCheaper ? 'text-green-mid' : 'text-muted'}`}>
                {phCheaper ? 'cheaper in PH' : sgCheaper ? 'cheaper in SG' : 'roughly at parity'}
              </div>
              <div className="mt-1.5 text-[10px] leading-[1.3] text-[#9C9C9C]">
                price-level only<br />before shipping
              </div>
            </div>
          ) : (
            <div className="min-w-[140px] rounded-[14px] border-[1.5px] border-line bg-sand-soft px-4 py-3.5 text-center text-[12px] text-muted">
              No cross-market<br />match yet
            </div>
          )}
          <div className="hidden h-12 w-px bg-gradient-to-b from-line to-transparent lg:block" />
        </div>

        <MarketColumn product={product} market="PH" compareCurrency={currency} cheaper={phCheaper} />
      </div>

      {/* FX disclaimer */}
      <div className="mx-4 flex items-center gap-2 rounded-[10px] bg-sand-soft px-4 py-2.5 sm:mx-7">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0">
          <circle cx="7" cy="7" r="6" stroke="#B8A898" strokeWidth="1.2" />
          <text x="7" y="10.5" textAnchor="middle" fontSize="9" fill="#B8A898" fontWeight="600">i</text>
        </svg>
        <span className="text-[12px] text-muted">
          1 SGD = {FX.SGD_PHP} PHP · FX rate updated {FX.updated} · Comparison is price-level only and excludes
          shipping, forwarding, and import duties
        </span>
      </div>
    </div>
  );
}
