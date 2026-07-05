import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { productById, bestListing, expectedDrop, PLATFORMS, MARKETS } from '../data/catalog';
import { upcomingEvents, eventDateLabel } from '../data/events';
import { fmtMarketPrice } from '../lib/format';
import { Card } from '../components/ui';

function AlertButton({ eventKey, prominent }) {
  const store = useStore();
  const on = store.eventAlerts.includes(eventKey);
  return (
    <button
      onClick={() => store.toggleEventAlert(eventKey)}
      className={`shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-semibold ${
        on
          ? 'bg-green-soft text-green'
          : prominent
            ? 'bg-primary-soft text-primary'
            : 'border border-line bg-white text-brown'
      }`}
    >
      {on ? '✓ Alert set' : '+ Set alert'}
    </button>
  );
}

export default function Alerts() {
  const store = useStore();
  const market = store.market;
  const events = upcomingEvents().filter((e) => e.markets.includes(market));
  const hero = events[0];
  const rest = events.slice(1);
  const heroAlertOn = hero && store.eventAlerts.includes(hero.key);

  // watchlist items with expected drops for the hero event
  const atRisk = store.watchlist
    .map((w) => ({ w, product: productById(w.productId) }))
    .filter(({ product, w }) => product && bestListing(product, w.market))
    .map(({ w, product }) => {
      const best = bestListing(product, w.market);
      const drop = expectedDrop(product);
      const onShopee = product.listings[w.market]?.shopee != null;
      const relevant = hero?.short.toLowerCase().includes('shopee') ? onShopee : true;
      return { w, product, best, drop, relevant };
    })
    .sort((a, b) => (b.relevant - a.relevant) || (b.product.dip - a.product.dip));

  const mayDrop = atRisk.filter((r) => r.relevant && r.drop.confidence !== 'Low').length;

  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-8 sm:px-7">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* left: calendar */}
        <div className="flex min-w-0 flex-1 flex-col gap-4 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[20px] font-bold tracking-[-0.3px] text-ink">Sale Calendar</h1>
              <div className="mt-0.5 text-[13px] text-muted">Double-day & platform events · SG & PH</div>
            </div>
            <div className="flex gap-2">
              {Object.values(MARKETS).map((m) => (
                <button
                  key={m.id}
                  onClick={() => store.setMarket(m.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${
                    market === m.id ? 'border border-primary bg-primary-soft' : 'border border-line bg-white'
                  }`}
                >
                  <span className="text-[13px]">{m.flag}</span>
                  <span className={`text-[12px] font-medium ${market === m.id ? 'text-primary' : 'text-brown'}`}>{m.short}</span>
                </button>
              ))}
            </div>
          </div>

          {/* hero event */}
          {hero && (
            <div className="relative overflow-hidden rounded-[14px] bg-gradient-to-br from-amber to-primary p-5 text-white">
              <div className="absolute -right-5 -top-5 size-[120px] rounded-full bg-white/[.06]" />
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[.1em] opacity-80">
                Coming up · {hero.daysUntil === 0 ? 'today' : `${hero.daysUntil} day${hero.daysUntil === 1 ? '' : 's'}`}
              </div>
              <div className="mb-1 text-[22px] font-bold tracking-[-0.4px] sm:text-[24px]">{hero.name}</div>
              <div className="mb-3.5 text-[13px] opacity-85">
                {eventDateLabel(hero.date)} · {hero.markets.map((m) => MARKETS[m].label).join(' & ')} · All categories
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="rounded-lg bg-white/[.18] px-3.5 py-2 text-center">
                  <div className="text-[22px] font-bold leading-none">{hero.daysUntil}</div>
                  <div className="mt-0.5 text-[10px] font-medium opacity-80">days</div>
                </div>
                <div className="flex flex-col justify-center gap-1">
                  {mayDrop > 0 && (
                    <div className="flex items-center gap-[7px]">
                      <div className="size-1.5 rounded-full bg-white/70" />
                      <span className="text-[13px] opacity-90">
                        {mayDrop} of your item{mayDrop === 1 ? '' : 's'} may drop {hero.typical[0]}–{hero.typical[1]}%
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-[7px]">
                    <div className="size-1.5 rounded-full bg-white/70" />
                    <span className="text-[13px] opacity-90">{hero.blurb}</span>
                  </div>
                </div>
                <button
                  onClick={() => store.toggleEventAlert(hero.key)}
                  className={`ml-auto rounded-[9px] px-4 py-2 text-[13px] font-bold ${
                    heroAlertOn ? 'bg-white/25 text-white' : 'bg-white/90 text-primary-deep'
                  }`}
                >
                  {heroAlertOn ? '✓ Alert set' : 'Set alert'}
                </button>
              </div>
            </div>
          )}

          {/* remaining events */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {rest.map((e) => {
              const big = e.big;
              return (
                <Card key={e.key} className="p-4">
                  <div className="mb-2.5 flex items-start justify-between">
                    <div>
                      <div className="mb-0.5 text-[10px] font-medium uppercase tracking-[.07em] text-muted">
                        {e.daysUntil} days
                      </div>
                      <div className="text-[16px] font-bold text-ink">{e.name}</div>
                      <div className="mt-0.5 text-[12px] text-muted">
                        {eventDateLabel(e.date)} · {e.markets.map((m) => MARKETS[m].short).join(' & ')}
                      </div>
                    </div>
                    <div className={`rounded-lg px-2.5 py-1.5 text-center ${big ? 'bg-primary-soft' : 'bg-sand-soft'}`}>
                      <div className={`text-[17px] font-bold ${big ? 'text-primary' : 'text-muted'}`}>{e.daysUntil}</div>
                      <div className={`text-[9px] font-medium ${big ? 'text-amber' : 'text-fainter'}`}>days</div>
                    </div>
                  </div>
                  <div className="mb-2.5 text-[12px] text-muted">{e.blurb}</div>
                  <AlertButton eventKey={e.key} prominent={big} />
                </Card>
              );
            })}
          </div>
        </div>

        {/* right: your items on the hero event */}
        <div className="w-full shrink-0 pt-5 lg:w-[320px] lg:border-l lg:border-line lg:pl-6">
          <div className="mb-1 text-[14px] font-semibold text-ink">Your items on {hero?.short}</div>
          <div className="mb-4 text-[12px] text-muted">
            Watchlisted items and how they historically behave on {hero?.short} in {MARKETS[market].label}.
          </div>
          <div className="flex flex-col gap-3">
            {atRisk.map(({ w, product, best, drop, relevant }) => {
              const cur = MARKETS[w.market].currency;
              const loP = best.price * (1 - drop.hi / 100);
              const hiP = best.price * (1 - drop.lo / 100);
              const uncertain = !relevant || drop.confidence === 'Low';
              return (
                <Card key={product.id + w.market} className="p-3.5">
                  <Link to={`/product/${product.id}`} className="mb-2.5 flex items-start gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-[7px] bg-sand text-[18px]">{product.emoji}</div>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-ink">{product.name}</div>
                      <div className="mt-px text-[11px] text-muted">
                        Now {fmtMarketPrice(best.price, w.market)} · {PLATFORMS[best.platform].label} {MARKETS[w.market].short}
                      </div>
                    </div>
                  </Link>
                  <div className={`rounded-[9px] px-3 py-2.5 ${uncertain ? 'bg-amber-soft' : 'bg-green-soft'}`}>
                    <div className={`mb-0.5 text-[12px] font-semibold ${uncertain ? 'text-amber-deep' : 'text-green'}`}>
                      {uncertain ? `Uncertain drop on ${hero?.key}` : `Expected drop on ${hero?.key}`}
                    </div>
                    <div className="text-[17px] font-bold text-ink">
                      {fmtMarketPrice(loP, w.market, { compact: cur === 'PHP' })}–{fmtMarketPrice(hiP, w.market, { compact: true })}
                    </div>
                    <div className={`mt-0.5 text-[11px] ${uncertain ? 'text-amber-deep' : 'text-green-mid'}`}>
                      ~{drop.lo}–{drop.hi}% · {relevant ? `${drop.confidence} confidence based on past double-day sales` : `Low confidence — not on ${hero?.short.split(' ')[0]}`}
                    </div>
                  </div>
                </Card>
              );
            })}
            {!atRisk.length && (
              <div className="rounded-xl border border-dashed border-line bg-white p-6 text-center text-[12px] text-muted">
                No watchlist items yet.{' '}
                <Link to="/search" className="font-semibold text-primary">Add some</Link> to see how sales affect them.
              </div>
            )}
            {hero && (
              <button
                onClick={() => store.toggleEventAlert(hero.key)}
                className={`w-full rounded-xl py-3 text-[14px] font-bold ${
                  heroAlertOn ? 'bg-green-soft text-green' : 'bg-primary text-white hover:bg-primary-deep'
                }`}
              >
                {heroAlertOn ? `✓ Alerting you when ${hero.short} starts` : `Alert me when ${hero.short} starts`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
