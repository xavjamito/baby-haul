import { useMemo, useRef, useState } from 'react';
import { PLATFORMS, MARKETS, priceHistory, monthLabel } from '../data/catalog';
import { fmtMarketPrice } from '../lib/format';
import { upcomingEvents } from '../data/events';

const RANGES = [
  { key: '1M', days: 31 },
  { key: '3M', days: 93 },
  { key: '6M', days: 186 },
  { key: 'All', days: 3650 },
];

const W = 560, H = 180, PAD_L = 40, PAD_R = 10, PAD_T = 16, PAD_B = 26;

/** Multi-platform interactive price history chart (SVG). */
export default function PriceChart({ product, market }) {
  const [range, setRange] = useState('6M');
  const [scrub, setScrub] = useState(null); // index into main series
  const svgRef = useRef(null);

  const days = RANGES.find((r) => r.key === range).days;
  const cutoff = Date.now() - days * 86400000;

  const series = useMemo(() => {
    const platforms = Object.keys(product.listings[market] || {});
    return platforms
      .map((platform) => ({
        platform,
        points: priceHistory(product, market, platform).filter((p) => p.t >= cutoff),
      }))
      .filter((s) => s.points.length > 1);
  }, [product, market, cutoff]);

  if (!series.length) return null;

  // best (cheapest current) platform is the main series
  const main = series.reduce((a, b) =>
    a.points[a.points.length - 1].price <= b.points[b.points.length - 1].price ? a : b);
  const rest = series.filter((s) => s !== main);

  const all = series.flatMap((s) => s.points.map((p) => p.price));
  const min = Math.min(...all), max = Math.max(...all);
  const span = max - min || 1;
  const t0 = main.points[0].t, t1 = main.points[main.points.length - 1].t;

  const x = (t) => PAD_L + ((t - t0) / (t1 - t0 || 1)) * (W - PAD_L - PAD_R);
  const y = (p) => PAD_T + (1 - (p - min) / span) * (H - PAD_T - PAD_B);
  const line = (pts) => pts.map((p) => `${x(p.t).toFixed(1)},${y(p.price).toFixed(1)}`).join(' ');

  // month tick labels
  const ticks = [];
  let lastMonth = -1;
  for (const p of main.points) {
    const m = new Date(p.t).getMonth();
    if (m !== lastMonth) {
      ticks.push({ t: p.t, label: monthLabel(p.t) });
      lastMonth = m;
    }
  }

  // sale event markers within range
  const eventMarkers = upcomingEvents(new Date(t0))
    .filter((e) => e.key !== 'payday' && e.date.getTime() >= t0 && e.date.getTime() <= t1)
    .map((e) => ({ t: e.date.getTime(), label: `${e.key} sale` }));

  const lastPt = main.points[main.points.length - 1];
  const scrubPt = scrub != null ? main.points[Math.min(scrub, main.points.length - 1)] : null;

  const onMove = (e) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const px = ((clientX - rect.left) / rect.width) * W;
    const frac = Math.max(0, Math.min(1, (px - PAD_L) / (W - PAD_L - PAD_R)));
    setScrub(Math.round(frac * (main.points.length - 1)));
  };

  const gridYs = [0.15, 0.45, 0.75];
  const priceAt = (fy) => max - fy * span;

  return (
    <div className="rounded-xl bg-white p-4 shadow-[0_1px_5px_rgba(0,0,0,.05)] sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[15px] font-semibold text-ink">Price history</span>
        <div className="flex gap-px rounded-lg bg-sand p-[3px]">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => { setRange(r.key); setScrub(null); }}
              className={`rounded-md px-2.5 py-1 text-[12px] ${
                range === r.key
                  ? 'bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(0,0,0,.08)]'
                  : 'font-medium text-fainter'
              }`}
            >
              {r.key}
            </button>
          ))}
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        className="block touch-none select-none"
        onMouseMove={onMove}
        onMouseLeave={() => setScrub(null)}
        onTouchMove={onMove}
        onTouchEnd={() => setScrub(null)}
      >
        {gridYs.map((fy) => (
          <g key={fy}>
            <line x1={PAD_L} y1={PAD_T + fy * (H - PAD_T - PAD_B)} x2={W - PAD_R} y2={PAD_T + fy * (H - PAD_T - PAD_B)} stroke="#F0E8E0" strokeWidth="1" />
            <text x={0} y={PAD_T + fy * (H - PAD_T - PAD_B) + 3} fontSize="10" fill="#C0B0A0">
              {fmtMarketPrice(priceAt(fy), market, { compact: true })}
            </text>
          </g>
        ))}

        {eventMarkers.map((m) => (
          <g key={m.t}>
            <line x1={x(m.t)} y1={PAD_T - 2} x2={x(m.t)} y2={H - PAD_B} stroke="#E59C2A" strokeWidth="1.2" strokeDasharray="4,3" opacity=".7" />
            <text x={x(m.t)} y={PAD_T - 5} textAnchor="middle" fontSize="9" fill="#E59C2A" fontWeight="600">{m.label}</text>
          </g>
        ))}

        <defs>
          <linearGradient id="mainGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D4714E" stopOpacity=".15" />
            <stop offset="100%" stopColor="#D4714E" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon
          points={`${line(main.points)} ${x(lastPt.t)},${H - PAD_B} ${x(main.points[0].t)},${H - PAD_B}`}
          fill="url(#mainGrad)"
        />

        {rest.map((s, i) => (
          <polyline
            key={s.platform}
            points={line(s.points)}
            fill="none"
            stroke={PLATFORMS[s.platform].color}
            strokeWidth="1.8"
            strokeLinejoin="round"
            opacity={0.75 - i * 0.2}
          />
        ))}
        <polyline points={line(main.points)} fill="none" stroke={PLATFORMS[main.platform].color} strokeWidth="2.5" strokeLinejoin="round" />

        {scrubPt ? (
          <g>
            <line x1={x(scrubPt.t)} y1={PAD_T} x2={x(scrubPt.t)} y2={H - PAD_B} stroke="#261E16" strokeWidth="1" opacity=".35" />
            <circle cx={x(scrubPt.t)} cy={y(scrubPt.price)} r="5" fill={PLATFORMS[main.platform].color} />
            <circle cx={x(scrubPt.t)} cy={y(scrubPt.price)} r="2.5" fill="white" />
            <rect x={Math.min(W - 120, Math.max(PAD_L, x(scrubPt.t) - 55))} y={PAD_T} width="110" height="24" rx="6" fill="#261E16" />
            <text x={Math.min(W - 120, Math.max(PAD_L, x(scrubPt.t) - 55)) + 55} y={PAD_T + 16} textAnchor="middle" fontSize="11" fill="white" fontWeight="600">
              {monthLabel(scrubPt.t)} {new Date(scrubPt.t).getDate()} · {fmtMarketPrice(scrubPt.price, market, { compact: true })}
            </text>
          </g>
        ) : (
          <g>
            <circle cx={x(lastPt.t)} cy={y(lastPt.price)} r="6" fill={PLATFORMS[main.platform].color} />
            <circle cx={x(lastPt.t)} cy={y(lastPt.price)} r="3" fill="white" />
            <rect x={W - 116} y={y(lastPt.price) - 30} width="106" height="24" rx="6" fill="#261E16" />
            <text x={W - 63} y={y(lastPt.price) - 14} textAnchor="middle" fontSize="11" fill="white" fontWeight="600">
              {fmtMarketPrice(lastPt.price, market)}
            </text>
          </g>
        )}

        {ticks.map((tk) => (
          <text key={tk.t} x={x(tk.t)} y={H - 8} textAnchor="middle" fontSize="10" fill="#9C8878">{tk.label}</text>
        ))}
      </svg>

      <div className="mt-2.5 flex flex-wrap gap-4">
        {[main, ...rest].map((s) => (
          <div key={s.platform} className="flex items-center gap-1.5">
            <div className="h-[2.5px] w-4 rounded-sm" style={{ background: PLATFORMS[s.platform].color }} />
            <span className="text-[12px] text-muted">
              {PLATFORMS[s.platform].label} {MARKETS[market].short}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
