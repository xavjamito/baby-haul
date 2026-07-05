import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'babyhaul-state-v1';

const DEFAULTS = {
  onboarded: false,
  market: 'SG', // home market
  categories: ['diapers', 'formula', 'wipes'],
  saleAlerts: true,
  compareCurrency: 'SGD',
  // watchlist item: { productId, market, target|null, alert, addedAt }
  watchlist: [],
  eventAlerts: [], // event keys the user set alerts for
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return DEFAULTS;
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const api = useMemo(() => {
    const patch = (p) => setState((s) => ({ ...s, ...p }));
    const isWatched = (productId, market) =>
      state.watchlist.some((w) => w.productId === productId && w.market === market);
    return {
      ...state,
      patch,
      completeOnboarding: ({ market, categories, saleAlerts }) =>
        patch({ onboarded: true, market, categories, saleAlerts, compareCurrency: market === 'PH' ? 'PHP' : 'SGD' }),
      setMarket: (market) => patch({ market }),
      setCompareCurrency: (compareCurrency) => patch({ compareCurrency }),
      isWatched,
      toggleWatch: (productId, market) =>
        setState((s) => {
          const exists = s.watchlist.some((w) => w.productId === productId && w.market === market);
          return {
            ...s,
            watchlist: exists
              ? s.watchlist.filter((w) => !(w.productId === productId && w.market === market))
              : [...s.watchlist, { productId, market, target: null, alert: true, addedAt: Date.now() }],
          };
        }),
      addWatch: (productId, market) =>
        setState((s) =>
          s.watchlist.some((w) => w.productId === productId && w.market === market)
            ? s
            : { ...s, watchlist: [...s.watchlist, { productId, market, target: null, alert: true, addedAt: Date.now() }] }),
      removeWatch: (productId, market) =>
        setState((s) => ({
          ...s,
          watchlist: s.watchlist.filter((w) => !(w.productId === productId && w.market === market)),
        })),
      setTarget: (productId, market, target) =>
        setState((s) => ({
          ...s,
          watchlist: s.watchlist.map((w) =>
            w.productId === productId && w.market === market ? { ...w, target } : w),
        })),
      toggleItemAlert: (productId, market) =>
        setState((s) => ({
          ...s,
          watchlist: s.watchlist.map((w) =>
            w.productId === productId && w.market === market ? { ...w, alert: !w.alert } : w),
        })),
      toggleEventAlert: (key) =>
        setState((s) => ({
          ...s,
          eventAlerts: s.eventAlerts.includes(key)
            ? s.eventAlerts.filter((k) => k !== key)
            : [...s.eventAlerts, key],
        })),
      resetAll: () => setState(DEFAULTS),
    };
  }, [state]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
