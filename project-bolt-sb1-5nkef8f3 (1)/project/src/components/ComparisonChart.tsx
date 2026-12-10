import { useState } from 'react';
import { formatEur, type SimInputs, type SimulationResult } from '@/lib/taxEngine';

interface ComparisonChartProps {
  inputs: SimInputs;
  result: SimulationResult;
}

interface SeriesConfig {
  key: 'etf' | 'stocks' | 'savings';
  label: string;
  color: string;
  fill: string;
}

const SERIES: SeriesConfig[] = [
  { key: 'etf', label: 'ETFs (Exit Tax)', color: '#1B365D', fill: 'rgba(27,54,93,0.08)' },
  { key: 'stocks', label: 'Stocks (CGT)', color: '#2C6E7F', fill: 'rgba(44,110,127,0.08)' },
  { key: 'savings', label: 'Savings (DIRT)', color: '#94a3b8', fill: 'rgba(148,163,184,0.08)' },
];

const W = 640;
const H = 300;
const PAD = { top: 16, right: 16, bottom: 30, left: 64 };

function buildPath(values: number[], maxNet: number): string {
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  return values
    .map((v, i) => {
      const x = PAD.left + (i / (values.length - 1)) * innerW;
      const y = PAD.top + innerH - (v / maxNet) * innerH;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export default function ComparisonChart({ inputs, result }: ComparisonChartProps) {
  const [hoverYear, setHoverYear] = useState<number | null>(null);

  const maxNet = Math.max(result.etf.netValue, result.stocks.netValue, result.savings.netValue, 1);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const gridLines = 4;
  const yTicks = Array.from({ length: gridLines + 1 }, (_, i) => (maxNet * i) / gridLines);
  const xTicks = Array.from({ length: inputs.years + 1 }, (_, i) => i).filter(
    (y) => inputs.years <= 10 || y % Math.ceil(inputs.years / 10) === 0 || y === inputs.years,
  );

  const hoverIdx = hoverYear;
  const hoverData =
    hoverIdx !== null
      ? {
          year: hoverIdx,
          etf: result.etf.timeline[hoverIdx]?.net ?? 0,
          stocks: result.stocks.timeline[hoverIdx]?.net ?? 0,
          savings: result.savings.timeline[hoverIdx]?.net ?? 0,
        }
      : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="Portfolio value comparison over time"
        onMouseLeave={() => setHoverYear(null)}
      >
        <defs>
          {SERIES.map((s) => {
            const values = result[s.key].timeline.map((p) => p.net);
            const line = buildPath(values, maxNet);
            const area = `${line} L${PAD.left + innerW},${PAD.top + innerH} L${PAD.left},${PAD.top + innerH} Z`;
            return (
              <defs key={s.key}>
                <linearGradient id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={s.color} stopOpacity="0" />
                </linearGradient>
                <clipPath id={`clip-${s.key}`}>
                  <path d={area} />
                </clipPath>
              </defs>
            );
          })}
        </defs>

        {yTicks.map((t, i) => {
          const y = PAD.top + innerH - (t / maxNet) * innerH;
          return (
            <g key={i}>
              <line x1={PAD.left} y1={y} x2={W - PAD.right} y2={y} stroke="#e2e8f0" strokeWidth="1" />
              <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                {formatEur(t)}
              </text>
            </g>
          );
        })}

        {xTicks.map((y) => {
          const x = PAD.left + (y / inputs.years) * innerW;
          return (
            <text key={y} x={x} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">
              {y}y
            </text>
          );
        })}

        {SERIES.map((s) => {
          const values = result[s.key].timeline.map((p) => p.net);
          const line = buildPath(values, maxNet);
          const area = `${line} L${PAD.left + innerW},${PAD.top + innerH} L${PAD.left},${PAD.top + innerH} Z`;
          return (
            <g key={s.key}>
              <path d={area} fill={`url(#grad-${s.key})`} />
              <path d={line} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" />
            </g>
          );
        })}

        {Array.from({ length: inputs.years + 1 }, (_, i) => i).map((y) => (
          <rect
            key={y}
            x={PAD.left + ((y - 0.5) / inputs.years) * innerW}
            y={PAD.top}
            width={innerW / inputs.years}
            height={innerH}
            fill="transparent"
            onMouseEnter={() => setHoverYear(y)}
          />
        ))}

        {hoverIdx !== null && (
          <g>
            <line
              x1={PAD.left + (hoverIdx / inputs.years) * innerW}
              y1={PAD.top}
              x2={PAD.left + (hoverIdx / inputs.years) * innerW}
              y2={PAD.top + innerH}
              stroke="#1B365D"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            {SERIES.map((s) => {
              const v = result[s.key].timeline[hoverIdx]?.net ?? 0;
              const cx = PAD.left + (hoverIdx / inputs.years) * innerW;
              const cy = PAD.top + innerH - (v / maxNet) * innerH;
              return <circle key={s.key} cx={cx} cy={cy} r="4" fill={s.color} stroke="#fff" strokeWidth="2" />;
            })}
          </g>
        )}
      </svg>

      {hoverData && (
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-lg border border-navy-100 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur">
          <div className="mb-1 font-semibold text-navy-700">Year {hoverData.year}</div>
          {SERIES.map((s) => (
            <div key={s.key} className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              <span className="text-slate-500">{s.label}</span>
              <span className="ml-auto font-medium tabular-nums">{formatEur(hoverData[s.key])}</span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
        {SERIES.map((s) => (
          <div key={s.key} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}
