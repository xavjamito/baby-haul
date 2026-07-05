import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import {
  CATEGORIES, MARKETS, PLATFORMS, platformsForMarket,
  searchProducts, bestListing, trendBadge, toSGD,
} from '../data/catalog';
import { SearchIcon, XIcon, SectionLabel } from '../components/ui';
import ProductCard from '../components/ProductCard';

const SORTS = [
  { key: 'best', label: 'Best price' },
  { key: 'unit', label: 'Unit price' },
  { key: 'drop', label: 'Biggest drop' },
  { key: 'name', label: 'Name' },
];

function Check({ on }) {
  return (
    <div className={`flex size-[15px] shrink-0 items-center justify-center rounded ${on ? 'bg-primary' : 'border-[1.5px] border-line bg-white'}`}>
      {on && (
        <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
          <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

export default function Search() {
  const store = useStore();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const cat = params.get('cat') || '';
  const [sort, setSort] = useState('best');
  const [platformFilter, setPlatformFilter] = useState([]); // empty = all
  const [markets, setMarkets] = useState([store.market]); // which markets to search
  const [trendFilter, setTrendFilter] = useState(null); // 'low' | 'high' | null
  const [priceMax, setPriceMax] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const market = store.market;
  const searchMarkets = markets.length ? markets : [market];

  const setQ = (v) => {
    const next = new URLSearchParams(params);
    if (v) next.set('q', v); else next.delete('q');
    setParams(next, { replace: true });
  };
  const setCat = (v) => {
    const next = new URLSearchParams(params);
    if (v) next.set('cat', v); else next.delete('cat');
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    let list = searchProducts(q, { category: cat || undefined });
    // market availability: product must be listed in at least one selected market
    list = list.filter((p) => searchMarkets.some((mk) => p.listings[mk]));
    // primary display market for each product: home market if available, else the other selected one
    let rows = list.map((p) => {
      const mk = p.listings[market] && searchMarkets.includes(market)
        ? market
        : searchMarkets.find((m) => p.listings[m]);
      return { product: p, market: mk, best: bestListing(p, mk) };
    }).filter((r) => r.best);

    if (platformFilter.length) {
      rows = rows.filter((r) =>
        platformFilter.some((pf) => r.product.listings[r.market]?.[pf] != null));
    }
    if (trendFilter) {
      rows = rows.filter((r) => {
        const t = trendBadge(r.product, r.market);
        if (!t) return false;
        return trendFilter === 'low' ? t.kind === 'low' || t.kind === 'good' : t.kind === 'high';
      });
    }
    if (priceMax) {
      rows = rows.filter((r) => toSGD(r.best.price, r.market) <= Number(priceMax));
    }

    const unitP = (r) => (r.product.unit ? toSGD(r.best.price, r.market) / r.product.unit.count : Infinity);
    const dropP = (r) => {
      const t = trendBadge(r.product, r.market);
      return t?.kind === 'low' ? -2 : t?.kind === 'good' ? -1 : t?.kind === 'high' ? 1 : 0;
    };
    rows.sort((a, b) => {
      if (sort === 'best') return toSGD(a.best.price, a.market) - toSGD(b.best.price, b.market);
      if (sort === 'unit') return unitP(a) - unitP(b);
      if (sort === 'drop') return dropP(a) - dropP(b);
      return a.product.name.localeCompare(b.product.name);
    });
    return rows;
  }, [q, cat, searchMarkets.join(), platformFilter.join(), trendFilter, priceMax, sort, market]);

  const catCounts = useMemo(() => {
    const base = searchProducts(q).filter((p) => searchMarkets.some((mk) => p.listings[mk]));
    const map = {};
    for (const p of base) map[p.category] = (map[p.category] || 0) + 1;
    return map;
  }, [q, searchMarkets.join()]);

  const togglePlatform = (id) =>
    setPlatformFilter((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const toggleMarket = (id) =>
    setMarkets((m) => (m.includes(id) ? (m.length > 1 ? m.filter((x) => x !== id) : m) : [...m, id]));

  const filtersPanel = (
    <div className="flex flex-col gap-5">
      <div>
        <SectionLabel className="mb-2.5 !text-[11px]">Category</SectionLabel>
        <div className="flex flex-col gap-1.5">
          {CATEGORIES.filter((c) => catCounts[c.id]).map((c) => (
            <button key={c.id} onClick={() => setCat(cat === c.id ? '' : c.id)} className="flex items-center gap-2 text-left">
              <Check on={cat === c.id} />
              <span className={`text-[13px] ${cat === c.id ? 'font-medium text-ink' : 'text-brown'}`}>{c.label}</span>
              <span className="ml-auto text-[12px] text-fainter">{catCounts[c.id]}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="h-px bg-line-soft" />
      <div>
        <SectionLabel className="mb-2.5 !text-[11px]">Platform</SectionLabel>
        <div className="flex flex-col gap-1.5">
          {Object.values(PLATFORMS).map((p) => (
            <button key={p.id} onClick={() => togglePlatform(p.id)} className="flex items-center gap-2 text-left">
              <Check on={!platformFilter.length || platformFilter.includes(p.id)} />
              <span className="text-[13px] text-brown">{p.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="h-px bg-line-soft" />
      <div>
        <SectionLabel className="mb-2.5 !text-[11px]">Market</SectionLabel>
        <div className="flex flex-col gap-1.5">
          {Object.values(MARKETS).map((m) => (
            <button key={m.id} onClick={() => toggleMarket(m.id)} className="flex items-center gap-2 text-left">
              <Check on={markets.includes(m.id)} />
              <span className="text-[13px]">{m.flag}</span>
              <span className="text-[13px] text-brown">{m.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="h-px bg-line-soft" />
      <div>
        <SectionLabel className="mb-2.5 !text-[11px]">Max price (SGD)</SectionLabel>
        <input
          type="number"
          value={priceMax}
          onChange={(e) => setPriceMax(e.target.value)}
          placeholder="e.g. 60"
          className="w-full rounded-lg border border-line bg-white px-3 py-2 text-[13px] outline-none focus:border-primary"
        />
      </div>
      <div className="h-px bg-line-soft" />
      <div>
        <SectionLabel className="mb-2.5 !text-[11px]">Price trend</SectionLabel>
        <div className="flex flex-col gap-1.5">
          <button onClick={() => setTrendFilter(trendFilter === 'low' ? null : 'low')} className="flex items-center gap-2 text-left">
            <Check on={trendFilter === 'low'} />
            <span className="text-[13px] text-brown">At or near low</span>
          </button>
          <button onClick={() => setTrendFilter(trendFilter === 'high' ? null : 'high')} className="flex items-center gap-2 text-left">
            <Check on={trendFilter === 'high'} />
            <span className="text-[13px] text-brown">Near high</span>
          </button>
        </div>
      </div>
      <button
        onClick={() => { setCat(''); setPlatformFilter([]); setTrendFilter(null); setPriceMax(''); setMarkets([market]); }}
        className="w-full rounded-lg bg-sand py-2 text-[13px] font-medium text-primary"
      >
        Clear all filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-8 sm:px-7">
      {/* search bar row */}
      <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
        <div className="flex max-w-[560px] flex-1 items-center gap-2.5 rounded-xl border-2 border-primary bg-white px-4 py-2.5">
          <SearchIcon size={17} color="#D4714E" strokeWidth={1.8} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search diapers, formula, wipes…"
            autoFocus
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium text-ink outline-none placeholder:text-faint"
          />
          {q && (
            <button onClick={() => setQ('')}><XIcon /></button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-muted">
            <strong className="text-ink">{results.length} result{results.length === 1 ? '' : 's'}</strong>
            {' '}in {searchMarkets.map((m) => MARKETS[m].label).join(' & ')}
          </span>
          <div className="mx-1 hidden h-4 w-px bg-line sm:block" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-brown outline-none"
          >
            {SORTS.map((s) => <option key={s.key} value={s.key}>Sort: {s.label}</option>)}
          </select>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-brown lg:hidden"
          >
            Filters {showFilters ? '▴' : '▾'}
          </button>
        </div>
      </div>

      {/* active filter chips */}
      {(cat || trendFilter || priceMax) && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {cat && (
            <button onClick={() => setCat('')} className="flex items-center gap-1.5 rounded-full border border-primary bg-primary-soft px-2.5 py-1 text-[12px] font-medium text-primary">
              {CATEGORIES.find((c) => c.id === cat)?.label} <XIcon size={10} color="#D4714E" />
            </button>
          )}
          {trendFilter && (
            <button onClick={() => setTrendFilter(null)} className="flex items-center gap-1.5 rounded-full border border-primary bg-primary-soft px-2.5 py-1 text-[12px] font-medium text-primary">
              {trendFilter === 'low' ? 'Near low' : 'Near high'} <XIcon size={10} color="#D4714E" />
            </button>
          )}
          {priceMax && (
            <button onClick={() => setPriceMax('')} className="flex items-center gap-1.5 rounded-full border border-primary bg-primary-soft px-2.5 py-1 text-[12px] font-medium text-primary">
              ≤ SGD {priceMax} <XIcon size={10} color="#D4714E" />
            </button>
          )}
        </div>
      )}

      <div className="flex gap-6">
        {/* sidebar (desktop) / collapsible (mobile) */}
        <div className={`${showFilters ? 'block' : 'hidden'} w-full shrink-0 rounded-xl border border-line bg-white p-4 lg:block lg:w-[228px] lg:self-start`}>
          {filtersPanel}
        </div>

        {/* results */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          {results.map((r) => (
            <ProductCard key={r.product.id + r.market} product={r.product} market={r.market} />
          ))}
          {!results.length && (
            <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center">
              <div className="mb-2 text-[28px]">🔍</div>
              <div className="text-[14px] font-semibold text-ink">No products found</div>
              <div className="mt-1 text-[13px] text-muted">
                Try a different search or clear your filters. We track a curated set of top baby SKUs.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
