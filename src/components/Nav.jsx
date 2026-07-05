import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { MARKETS } from '../data/catalog';
import { Logo } from './ui';

const TABS = [
  { to: '/', label: 'Home', end: true },
  { to: '/search', label: 'Search' },
  { to: '/watchlist', label: 'Watchlist' },
  { to: '/alerts', label: 'Alerts' },
  { to: '/budget', label: 'Budget Builder' },
];

function MarketPill() {
  const store = useStore();
  const m = MARKETS[store.market];
  const other = store.market === 'SG' ? 'PH' : 'SG';
  return (
    <button
      onClick={() => store.setMarket(other)}
      title={`Switch home market to ${MARKETS[other].label}`}
      className="flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 hover:border-primary/50"
    >
      <span className="text-[13px]">{m.flag}</span>
      <span className="text-[12px] font-medium text-brown">{m.label}</span>
      <svg width="9" height="5" viewBox="0 0 9 5" fill="none">
        <path d="M1 1L4.5 4.5L8 1" stroke="#9C8878" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function TopNav() {
  const store = useStore();
  const count = store.watchlist.length;
  return (
    <div className="sticky top-0 z-40 hidden h-14 items-center gap-0 border-b border-line bg-white px-7 md:flex">
      <Link to="/" className="mr-9 flex items-center gap-2">
        <Logo />
        <span className="text-[17px] font-bold tracking-[-0.2px] text-ink">BabyHaul</span>
      </Link>
      <div className="flex gap-0.5">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `rounded-lg px-3.5 py-1.5 text-[13px] ${
                isActive ? 'bg-cream font-semibold text-ink' : 'font-medium text-muted hover:text-brown'
              }`
            }
          >
            {t.label}
            {t.to === '/watchlist' && count > 0 && (
              <span className="ml-1.5 rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">{count}</span>
            )}
          </NavLink>
        ))}
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        <MarketPill />
        <div className="flex size-8 items-center justify-center rounded-full bg-primary">
          <span className="text-[13px] font-semibold text-white">X</span>
        </div>
      </div>
    </div>
  );
}

const ICONS = {
  home: (a) => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M2 10L10 3L18 10V18H13V13H7V18H2V10Z" fill={a ? '#D4714E' : 'none'} stroke={a ? 'none' : '#B8A898'} strokeWidth="1.4" />
    </svg>
  ),
  search: (a) => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="8.5" cy="8.5" r="5.5" stroke={a ? '#D4714E' : '#B8A898'} strokeWidth="1.4" />
      <path d="M13 13L17.5 17.5" stroke={a ? '#D4714E' : '#B8A898'} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
  watchlist: (a) => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M10 17L4 11C2 9 2 6.5 4 4.5C6 2.5 9 2.5 10 4.5C11 2.5 14 2.5 16 4.5C18 6.5 18 9 16 11L10 17Z" fill={a ? '#D4714E' : 'none'} stroke={a ? 'none' : '#B8A898'} strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  ),
  alerts: (a) => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M10 2C8 2 6 3.8 6 6V10L4.5 12H15.5L14 10V6C14 3.8 12 2 10 2Z" fill={a ? '#D4714E' : 'none'} stroke={a ? 'none' : '#B8A898'} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8.5 12C8.5 12.8 9.2 13.5 10 13.5S11.5 12.8 11.5 12" stroke={a ? 'white' : '#B8A898'} strokeWidth="1.4" />
    </svg>
  ),
  budget: (a) => (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="2" y="5" width="16" height="12" rx="2.5" stroke={a ? '#D4714E' : '#B8A898'} strokeWidth="1.4" />
      <path d="M6 5V4C6 2.9 6.9 2 8 2H12C13.1 2 14 2.9 14 4V5" stroke={a ? '#D4714E' : '#B8A898'} strokeWidth="1.4" />
      <path d="M2 9H18" stroke={a ? '#D4714E' : '#B8A898'} strokeWidth="1.4" />
    </svg>
  ),
};

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/search', label: 'Search', icon: 'search' },
  { to: '/watchlist', label: 'Watchlist', icon: 'watchlist' },
  { to: '/alerts', label: 'Alerts', icon: 'alerts' },
  { to: '/budget', label: 'Budget', icon: 'budget' },
];

export function BottomNav() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex h-[68px] items-start border-t border-line bg-white pt-2.5 md:hidden">
      {MOBILE_TABS.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className="flex flex-1 flex-col items-center gap-0.5">
          {({ isActive }) => (
            <>
              {ICONS[t.icon](isActive)}
              <span className={`text-[9px] ${isActive ? 'font-semibold text-primary' : 'font-medium text-fainter'}`}>
                {t.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}

export function MobileHeader() {
  const store = useStore();
  const navigate = useNavigate();
  const m = MARKETS[store.market];
  const other = store.market === 'SG' ? 'PH' : 'SG';
  return (
    <div className="flex items-center justify-between px-4 pb-3 pt-4 md:hidden">
      <Link to="/" className="flex items-center gap-2">
        <Logo size={28} />
        <span className="text-[18px] font-bold text-ink">BabyHaul</span>
      </Link>
      <div className="flex items-center gap-2">
        <button
          onClick={() => store.setMarket(other)}
          className="flex items-center gap-1 rounded-2xl border border-line bg-white px-2.5 py-1"
        >
          <span className="text-[13px]">{m.flag}</span>
          <span className="text-[11px] font-medium text-brown">{m.short}</span>
        </button>
        <button
          onClick={() => navigate('/alerts')}
          className="relative flex size-8 items-center justify-center rounded-full border border-line bg-white"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2C6 2 4.5 3.5 4.5 5.5V9.5L3 11H13L11.5 9.5V5.5C11.5 3.5 10 2 8 2Z" stroke="#5C4A3A" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M6.5 11C6.5 11.8 7.2 12.5 8 12.5C8.8 12.5 9.5 11.8 9.5 11" stroke="#5C4A3A" strokeWidth="1.3" />
          </svg>
          <span className="absolute right-1.5 top-1.5 size-[7px] rounded-full border-[1.5px] border-cream bg-primary" />
        </button>
      </div>
    </div>
  );
}
