import { formatEur } from '@/lib/taxEngine';
import type { CategoryForecast } from '@/lib/cashflow';

interface ForecastChartProps {
  forecasts: CategoryForecast[];
}

export default function ForecastChart({ forecasts }: ForecastChartProps) {
  const max = Math.max(...forecasts.map((f) => Math.max(f.current, f.forecast)), 1);

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-navy-300" /> Current spend
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-teal-600" /> Forecast (smoothed + 3%)
        </span>
      </div>
      {forecasts.map((f, i) => (
        <div key={f.category} className="flex items-center gap-3">
          <span className="w-40 shrink-0 truncate text-xs font-medium text-slate-600 sm:w-48">
            {f.category}
          </span>
          <div className="flex-1 space-y-1.5">
            <div className="h-4 w-full overflow-hidden rounded-md bg-slate-100">
              <div
                className="flex h-full items-center justify-end rounded-md bg-navy-300 pr-2 transition-all duration-500"
                style={{ width: `${(f.current / max) * 100}%` }}
              >
                <span className="text-[10px] font-medium tabular-nums text-white">
                  {formatEur(f.current)}
                </span>
              </div>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-md bg-slate-100">
              <div
                className="flex h-full items-center justify-end rounded-md bg-teal-600 pr-2 transition-all duration-500"
                style={{ width: `${(f.forecast / max) * 100}%` }}
              >
                <span className="text-[10px] font-medium tabular-nums text-white">
                  {formatEur(f.forecast)}
                </span>
              </div>
            </div>
          </div>
          <span
            className={`w-16 shrink-0 text-right text-[11px] font-semibold tabular-nums ${
              f.forecast > f.current ? 'text-red-500' : f.forecast < f.current ? 'text-teal-700' : 'text-slate-400'
            }`}
          >
            {f.forecast > f.current ? '+' : ''}
            {formatEur(f.forecast - f.current)}
          </span>
        </div>
      ))}
    </div>
  );
}
