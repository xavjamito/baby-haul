import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { CATEGORIES, MARKETS, PRODUCTS, bestListing } from '../data/catalog';
import { upcomingEvents } from '../data/events';
import { SectionLabel, SearchIcon } from '../components/ui';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const store = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const market = store.market;
  const events = upcomingEvents().filter((e) => e.markets.includes(market)).slice(0, 3);
  const next = events[0];
  const trending = PRODUCTS.filter((p) => p.trending && p.listings[market]);
  const popular = PRODUCTS.filter((p) => p.popular && p.listings[market]).slice(0, 3);

  const submit = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search');
  };

  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-8 sm:px-7">
      {/* hero */}
      <div className="flex flex-col items-center px-0 pb-8 pt-8 sm:pb-10 sm:pt-14">
        <h1 className="mb-2.5 text-center text-[28px] font-bold leading-[1.15] tracking-[-0.8px] text-ink sm:text-[36px]">
          Find the best baby price
        </h1>
        <p className="mb-7 text-center text-[14px] text-muted sm:text-[16px]">
          Across Shopee, Lazada, Amazon & brand stores · Singapore & Philippines
        </p>
        <form
          onSubmit={submit}
          className="flex w-full max-w-[640px] items-center gap-3 rounded-2xl border-2 border-primary bg-white px-4 py-3 shadow-[0_6px_24px_rgba(212,113,78,.13)] sm:px-5 sm:py-3.5"
        >
          <SearchIcon size={22} color="#D4714E" strokeWidth={2} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='e.g. "Pampers Baby Dry M" or "Friso Gold Stage 2"'
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint sm:text-[16px]"
          />
          <button type="submit" className="shrink-0 rounded-[10px] bg-primary px-4 py-2 text-[13px] font-semibold text-white hover:bg-primary-deep sm:px-5 sm:text-[14px]">
            Search
          </button>
        </form>

        {/* category chips */}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {[...CATEGORIES.slice(0, 5), { id: '', label: 'All categories', emoji: '👶' }].map((c) => (
            <Link
              key={c.id || 'all'}
              to={c.id ? `/search?cat=${c.id}` : '/search'}
              className="flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 hover:border-primary/50"
            >
              <span className="text-[15px]">{c.emoji}</span>
              <span className="text-[13px] font-medium text-ink">{c.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* sale banner */}
      {next && (
        <Link
          to="/alerts"
          className="mb-8 flex items-center gap-4 rounded-[14px] bg-gradient-to-br from-amber to-primary p-4 sm:p-5"
        >
          <div className="rounded-lg bg-white/20 px-3.5 py-2 text-center">
            <div className="text-[24px] font-bold leading-none text-white">{next.daysUntil}</div>
            <div className="mt-0.5 text-[9px] font-medium text-white/80">days</div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-semibold uppercase tracking-[.1em] text-white/75">
              Coming up · {MARKETS[market].label}
            </div>
            <div className="truncate text-[16px] font-bold text-white sm:text-[18px]">{next.name}</div>
            <div className="mt-0.5 truncate text-[12px] text-white/85">{next.blurb}</div>
          </div>
          <span className="hidden shrink-0 rounded-lg bg-white/90 px-4 py-2 text-[13px] font-bold text-primary-deep sm:block">
            View calendar →
          </span>
        </Link>
      )}

      <div className="grid grid-cols-1 gap-8 border-t border-line pt-6 md:grid-cols-2">
        {/* trending */}
        <div>
          <SectionLabel className="mb-3">Trending searches</SectionLabel>
          <div className="flex flex-col gap-2">
            {trending.map((p) => (
              <Link key={p.id} to={`/product/${p.id}`} className="group flex items-center gap-2.5">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0">
                  <circle cx="7" cy="7" r="6" stroke="#D0C8C0" strokeWidth="1.2" />
                  <path d="M7 4V7L9 8.5" stroke="#D0C8C0" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                <span className="text-[13px] text-brown group-hover:text-primary">{p.name}</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 6H9M9 6L6.5 3.5M9 6L6.5 8.5" stroke="#C0B0A0" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </Link>
            ))}
          </div>
        </div>

        {/* upcoming sales */}
        <div>
          <SectionLabel className="mb-3">Upcoming sales</SectionLabel>
          <div className="flex flex-col gap-2">
            {events.map((e, i) => (
              <Link
                key={e.key + e.markets.join()}
                to="/alerts"
                className={`flex items-center justify-between rounded-[10px] px-3 py-2.5 ${i === 0 ? 'bg-amber-soft' : 'bg-sand-soft'}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[13px]">{e.markets.map((mk) => MARKETS[mk].flag).join(' ')}</span>
                  <span className="text-[13px] font-medium text-ink">
                    {e.short} · {e.markets.map((mk) => MARKETS[mk].short).join(' & ')}
                  </span>
                </div>
                <span className={`text-[12px] font-semibold ${i === 0 ? 'text-amber-deep' : 'text-muted'}`}>
                  {e.daysUntil === 0 ? 'today' : `${e.daysUntil} days`}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* popular products */}
      <div className="mt-8">
        <div className="mb-3.5 flex items-center justify-between">
          <span className="text-[16px] font-semibold text-ink">Popular right now</span>
          <Link to="/search" className="text-[13px] font-medium text-primary">See all →</Link>
        </div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {popular.map((p) => bestListing(p, market) && <ProductCard key={p.id} product={p} market={market} />)}
        </div>
      </div>
    </div>
  );
}
