import { useMemo, useState } from 'react';
import { Check, Copy, Info, TrendingUp, Wallet, Receipt, PiggyBank } from 'lucide-react';
import { simulate, formatEur, type SimInputs, type AssetClassResult } from '@/lib/taxEngine';
import ComparisonChart from './ComparisonChart';

interface SimulatorProps {
  inputs: SimInputs;
  onChange: (inputs: SimInputs) => void;
}

const CARD_STYLES: Record<
  AssetClassResult['key'],
  { ring: string; icon: React.ReactNode; note: string }
> = {
  etf: {
    ring: 'border-navy-700/20 bg-white',
    icon: <TrendingUp className="h-4 w-4 text-navy-700" />,
    note: '8-yr Deemed Disposal · 38% Exit Tax',
  },
  stocks: {
    ring: 'border-teal-600/25 bg-white',
    icon: <Wallet className="h-4 w-4 text-teal-700" />,
    note: '31% CGT · €1,270 annual exemption',
  },
  savings: {
    ring: 'border-slate-300 bg-white',
    icon: <PiggyBank className="h-4 w-4 text-slate-500" />,
    note: '33% DIRT on all interest',
  },
};

export default function Simulator({ inputs, onChange }: SimulatorProps) {
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => simulate(inputs), [inputs]);

  const set = (patch: Partial<SimInputs>) => onChange({ ...inputs, ...patch });

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText());
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summaryText();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const summaryText = () =>
    [
      `Wealth Meridian — Irish Tax & FIRE Simulation`,
      ``,
      `Assumptions: ${formatEur(inputs.initialInvestment)} initial, ${formatEur(
        inputs.monthlyContribution,
      )}/month, ${inputs.years} years at ${inputs.annualReturn}% p.a. gross.`,
      ``,
      `NET (post-tax) portfolio value at year ${inputs.years}:`,
      ...([result.etf, result.stocks, result.savings].map(
        (r) => `• ${r.label}: ${formatEur(r.netValue)} (tax paid: ${formatEur(r.taxPaid)})`,
      )),
      ``,
      `Best after-tax outcome: ${result.best.label} at ${formatEur(result.best.netValue)}.`,
      `Tax drag vs tax-free growth: ${formatEur(
        result.worst.grossValue - result.worst.netValue,
      )} on the least efficient option.`,
      ``,
      `Educational Tax Modeling Tool — Not regulated financial advice.`,
    ].join('\n');

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy-800">
              Irish Tax &amp; FIRE Simulator
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Model net portfolio value across Ireland's three tax regimes.
            </p>
          </div>
          <button
            onClick={copySummary}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 ${
              copied
                ? 'bg-teal-600 text-white'
                : 'bg-navy-700 text-white hover:bg-navy-600 active:scale-95'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Summary'}
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <SliderField
            label="Initial Investment"
            value={formatEur(inputs.initialInvestment)}
            min={0}
            max={100000}
            step={1000}
            raw={inputs.initialInvestment}
            onChange={(v) => set({ initialInvestment: v })}
          />
          <SliderField
            label="Monthly Contribution"
            value={formatEur(inputs.monthlyContribution)}
            min={100}
            max={5000}
            step={50}
            raw={inputs.monthlyContribution}
            onChange={(v) => set({ monthlyContribution: v })}
          />
          <SliderField
            label="Time Horizon"
            value={`${inputs.years} years`}
            min={5}
            max={30}
            step={1}
            raw={inputs.years}
            onChange={(v) => set({ years: v })}
          />
          <SliderField
            label="Expected Annual Return"
            value={`${inputs.annualReturn.toFixed(1)}%`}
            min={4}
            max={12}
            step={0.5}
            raw={inputs.annualReturn}
            onChange={(v) => set({ annualReturn: v })}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-navy-800">
            Net Portfolio Value Over Time
          </h3>
          <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-medium text-navy-600">
            after-tax
          </span>
        </div>
        <ComparisonChart inputs={inputs} result={result} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {([result.etf, result.stocks, result.savings] as AssetClassResult[]).map((r) => {
          const style = CARD_STYLES[r.key];
          const isBest = r.key === result.best.key;
          return (
            <div
              key={r.key}
              className={`relative rounded-xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${style.ring}`}
            >
              {isBest && (
                <span className="absolute -top-2.5 right-3 rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Best net
                </span>
              )}
              <div className="flex items-center gap-2">
                {style.icon}
                <span className="text-xs font-semibold text-slate-600">{r.label}</span>
              </div>
              <div className="mt-2 font-display text-xl font-bold tabular-nums text-navy-800">
                {formatEur(r.netValue)}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">{style.note}</div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                <span className="flex items-center gap-1 text-slate-400">
                  <Receipt className="h-3 w-3" /> Tax paid
                </span>
                <span className="font-medium tabular-nums text-slate-600">
                  {formatEur(r.taxPaid)}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      <div className="flex items-start gap-2 rounded-xl bg-navy-50 px-4 py-3 text-[11px] leading-relaxed text-navy-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>
          Exit Tax on ETFs applies at year 8 (deemed disposal) and at final disposal. Stocks
          assume annual harvesting of the €1,270 CGT exemption and a final disposal. Savings
          assume DIRT is deducted as interest accrues. Returns are illustrative, not
          guaranteed.
        </p>
      </div>
    </div>
  );
}

interface SliderFieldProps {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  raw: number;
  onChange: (v: number) => void;
}

function SliderField({ label, value, min, max, step, raw, onChange }: SliderFieldProps) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label className="text-xs font-medium text-slate-600">{label}</label>
        <span className="rounded-md bg-navy-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-navy-700">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={raw}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider-input"
        aria-label={label}
      />
      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
        <span>
          {min >= 1000 ? `${min / 1000}k` : min}
          {label === 'Time Horizon' ? ' yr' : label === 'Expected Annual Return' ? '%' : '€'}
        </span>
        <span>
          {max >= 1000 ? `${max / 1000}k` : max}
          {label === 'Time Horizon' ? ' yr' : label === 'Expected Annual Return' ? '%' : '€'}
        </span>
      </div>
    </div>
  );
}
