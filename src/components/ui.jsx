// Small shared UI primitives matching the design system

export function Logo({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26">
      <circle cx="13" cy="13" r="13" fill="#D4714E" />
      <path
        d="M13 6.5C18 8.5 18.5 14 18.5 14.5C18.5 17.5 16 19.5 13 19.5C13 17 11 15 9 13.5C7 12 6.5 10 8.5 9C10.5 8 12 6.5 13 6.5Z"
        fill="white"
        opacity=".92"
      />
      <line x1="13" y1="19.5" x2="13" y2="15" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

const BADGE_STYLES = {
  low: 'bg-green-soft text-green',
  good: 'bg-green-soft text-green',
  high: 'bg-amber-soft text-amber-deep',
  avg: 'bg-sand-soft text-muted',
  primary: 'bg-primary-soft text-primary',
  blue: 'bg-blue-soft text-blue',
};

export function Badge({ kind = 'avg', children, className = '' }) {
  return (
    <span className={`inline-block rounded-[5px] px-2 py-0.5 text-[11px] font-semibold ${BADGE_STYLES[kind]} ${className}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = '', ...rest }) {
  return (
    <div className={`rounded-xl bg-white shadow-[0_1px_5px_rgba(0,0,0,.05)] ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function SectionLabel({ children, className = '' }) {
  return (
    <div className={`text-[12px] font-semibold uppercase tracking-[.08em] text-muted ${className}`}>
      {children}
    </div>
  );
}

export function SearchIcon({ size = 18, color = '#B8A898', strokeWidth = 1.5 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <circle cx="7.5" cy="7.5" r="5.5" stroke={color} strokeWidth={strokeWidth} />
      <path d="M12 12L16.5 16.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </svg>
  );
}

export function BellIcon({ size = 16, color = '#E59C2A', filled = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M8 2C5.8 2 4 3.8 4 6V10L2.5 11.5H13.5L12 10V6C12 3.8 10.2 2 8 2Z"
        stroke={color}
        strokeWidth="1.3"
        strokeLinejoin="round"
        fill={filled ? color : 'none'}
      />
      <path d="M6.5 11.5C6.5 12.3 7.2 13 8 13C8.8 13 9.5 12.3 9.5 11.5" stroke={color} strokeWidth="1.3" />
    </svg>
  );
}

export function StarIcon({ size = 16, filled = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M8 2L10 6H14L11 8.5L12 13L8 10.5L4 13L5 8.5L2 6H6L8 2Z"
        fill={filled ? '#D4714E' : 'none'}
        stroke={filled ? 'none' : '#C8B8A8'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function XIcon({ size = 14, color = '#B8A898' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="M2 2L12 12M12 2L2 12" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
