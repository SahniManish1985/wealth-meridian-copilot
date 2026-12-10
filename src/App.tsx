import { useState } from 'react';
import { Compass } from 'lucide-react';
import Simulator from '@/components/Simulator';
import ChatPanel from '@/components/ChatPanel';
import type { SimInputs } from '@/lib/taxEngine';

export default function App() {
  const [inputs, setInputs] = useState<SimInputs>({
    initialInvestment: 10000,
    monthlyContribution: 500,
    years: 20,
    annualReturn: 7,
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100">
      <header className="sticky top-0 z-40 border-b border-navy-100/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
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
          </div>
          <span className="hidden rounded-full border border-teal-600/20 bg-teal-50 px-3 py-1.5 text-[11px] font-medium text-teal-800 sm:block">
            Republic of Ireland · Retail Investor Edition
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2">
        <Simulator inputs={inputs} onChange={setInputs} />
        <ChatPanel />
      </main>
    </div>
  );
}
