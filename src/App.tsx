import { useState } from 'react';
import { Compass } from 'lucide-react';
import Simulator from '@/components/Simulator';
import ChatPanel from '@/components/ChatPanel';
import Cashflow from '@/components/Cashflow';
import type { SimInputs } from '@/lib/taxEngine';

type Tab = 'dashboard' | 'cashflow';

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [inputs, setInputs] = useState<SimInputs>({
    initialInvestment: 10000,
    monthlyContribution: 500,
    years: 20,
    annualReturn: 7,
  });

  const handleSimulateSurplus = (monthlySurplus: number) => {
    setInputs((prev) => ({
      ...prev,
      monthlyContribution: Math.min(Math.max(Math.round(monthlySurplus / 50) * 50, 100), 5000),
    }));
    setTab('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'dashboard', label: 'Tax & FIRE Simulator' },
    { key: 'cashflow', label: 'Cashflow & Surplus Forecaster' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100">
      <header className="sticky top-0 z-40 border-b border-navy-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between py-3.5">
            <button
              onClick={() => setTab('dashboard')}
              className="flex items-center gap-3 text-left"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-700 shadow-md shadow-navy-700/20">
                <Compass className="h-5 w-5 text-teal-200" />
              </span>
              <div>
                <h1 className="font-display text-lg font-bold leading-tight text-navy-800">
                  Wealth Meridian
                </h1>
                <p className="text-[11px] font-medium tracking-wide text-teal-700">
                  AI Irish Tax &amp; Wealth Co-Pilot
                </p>
              </div>
            </button>
            <span className="hidden rounded-full border border-teal-600/20 bg-teal-50 px-3 py-1.5 text-[11px] font-medium text-teal-800 sm:block">
              Republic of Ireland · Retail Investor Edition
            </span>
          </div>
          <nav className="flex gap-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                  tab === t.key
                    ? 'text-navy-800'
                    : 'text-slate-400 hover:text-navy-600'
                }`}
              >
                {t.label}
                <span
                  className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full transition-all duration-200 ${
                    tab === t.key ? 'bg-teal-600' : 'bg-transparent'
                  }`}
                />
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {tab === 'dashboard' ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <Simulator inputs={inputs} onChange={setInputs} />
            <ChatPanel />
          </div>
        ) : (
          <div className="mx-auto max-w-4xl">
            <Cashflow onSimulateSurplus={handleSimulateSurplus} />
          </div>
        )}
      </main>
    </div>
  );
}
