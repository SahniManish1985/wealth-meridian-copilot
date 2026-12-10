export interface SimInputs {
  initialInvestment: number;
  monthlyContribution: number;
  years: number;
  annualReturn: number; // percent, e.g. 7
}

export interface AssetClassResult {
  key: 'etf' | 'stocks' | 'savings';
  label: string;
  grossValue: number; // value before any tax
  taxPaid: number;
  netValue: number;
  totalContributed: number;
  timeline: { year: number; net: number }[];
}

export interface SimulationResult {
  etf: AssetClassResult;
  stocks: AssetClassResult;
  savings: AssetClassResult;
  best: AssetClassResult;
  worst: AssetClassResult;
}

const EXIT_TAX_ETF = 0.38;
const CGT_RATE = 0.31;
const CGT_ANNUAL_EXEMPTION = 1270;
const DIRT_RATE = 0.33;
const DEEMED_DISPOSAL_YEAR = 8;

interface MonthlyState {
  balance: number;
  basis: number;
}

export function simulate(inputs: SimInputs): SimulationResult {
  const r = inputs.annualReturn / 100;
  const monthlyRate = Math.pow(1 + r, 1 / 12) - 1;
  const months = inputs.years * 12;

  const etf = simulateEtf(inputs, monthlyRate, months);
  const stocks = simulateStocks(inputs, monthlyRate, months);
  const savings = simulateSavings(inputs, monthlyRate, months);

  const all = [etf, stocks, savings];
  const best = all.reduce((a, b) => (b.netValue > a.netValue ? b : a));
  const worst = all.reduce((a, b) => (b.netValue < a.netValue ? b : a));

  return { etf, stocks, savings, best, worst };
}

function monthlyContributionAt(inputs: SimInputs, monthIndex: number): number {
  return inputs.monthlyContribution;
}

function simulateEtf(
  inputs: SimInputs,
  monthlyRate: number,
  months: number,
): AssetClassResult {
  const state: MonthlyState = {
    balance: inputs.initialInvestment,
    basis: inputs.initialInvestment,
  };
  const timeline: { year: number; net: number }[] = [{ year: 0, net: state.balance }];
  let ddTaxPaid = 0;

  for (let m = 1; m <= months; m++) {
    state.balance += monthlyContributionAt(inputs, m);
    state.basis += monthlyContributionAt(inputs, m);
    state.balance *= 1 + monthlyRate;

    // Deemed Disposal: at the end of year 8, gains are taxed as if disposed.
    if (m === DEEMED_DISPOSAL_YEAR * 12) {
      const gain = state.balance - state.basis;
      if (gain > 0) {
        const tax = gain * EXIT_TAX_ETF;
        state.balance -= tax;
        ddTaxPaid += tax;
      }
      state.basis = state.balance;
    }

    if (m % 12 === 0) {
      timeline.push({ year: m / 12, net: state.balance });
    }
  }

  // Final disposal: exit tax on the remaining gain above basis.
  const finalGain = state.balance - state.basis;
  const finalTax = Math.max(finalGain, 0) * EXIT_TAX_ETF;
  const taxPaid = ddTaxPaid + finalTax;
  const netValue = state.balance - finalTax;
  const grossValue = timeline[timeline.length - 1].net + ddTaxPaid + finalTax;

  return {
    key: 'etf',
    label: 'ETFs (Exit Tax)',
    grossValue,
    taxPaid,
    netValue,
    totalContributed: inputs.initialInvestment + inputs.monthlyContribution * months,
    timeline,
  };
}

function simulateStocks(
  inputs: SimInputs,
  monthlyRate: number,
  months: number,
): AssetClassResult {
  const state: MonthlyState = {
    balance: inputs.initialInvestment,
    basis: inputs.initialInvestment,
  };
  const timeline: { year: number; net: number }[] = [{ year: 0, net: state.balance }];
  let harvestedTaxFree = 0;

  for (let m = 1; m <= months; m++) {
    state.balance += monthlyContributionAt(inputs, m);
    state.basis += monthlyContributionAt(inputs, m);
    state.balance *= 1 + monthlyRate;

    // Each year-end: harvest gains up to the annual CGT exemption tax-free
    // (sell and rebuy, stepping the FIFO basis up to market value).
    if (m % 12 === 0) {
      const gain = state.balance - state.basis;
      const harvest = Math.min(Math.max(gain, 0), CGT_ANNUAL_EXEMPTION);
      state.basis += harvest;
      harvestedTaxFree += harvest;
      timeline.push({ year: m / 12, net: state.balance });
    }
  }

  // Final disposal: 31% CGT on remaining gain, with the final year's exemption.
  const finalGain = state.balance - state.basis;
  const taxable = Math.max(finalGain - CGT_ANNUAL_EXEMPTION, 0);
  const taxPaid = taxable * CGT_RATE;
  const netValue = state.balance - taxPaid;
  const grossValue = state.balance;

  return {
    key: 'stocks',
    label: 'Direct Stocks (CGT)',
    grossValue,
    taxPaid,
    netValue,
    totalContributed: inputs.initialInvestment + inputs.monthlyContribution * months,
    timeline,
  };
}

function simulateSavings(
  inputs: SimInputs,
  monthlyRate: number,
  months: number,
): AssetClassResult {
  let balance = inputs.initialInvestment;
  const timeline: { year: number; net: number }[] = [{ year: 0, net: balance }];
  let grossInterest = 0;

  for (let m = 1; m <= months; m++) {
    balance += monthlyContributionAt(inputs, m);
    const interest = balance * monthlyRate;
    balance += interest * (1 - DIRT_RATE);
    grossInterest += interest;

    if (m % 12 === 0) {
      timeline.push({ year: m / 12, net: balance });
    }
  }

  const taxPaid = grossInterest * DIRT_RATE;
  const grossValue = balance + taxPaid;

  return {
    key: 'savings',
    label: 'High-Yield Savings (DIRT)',
    grossValue,
    taxPaid,
    netValue: balance,
    totalContributed: inputs.initialInvestment + inputs.monthlyContribution * months,
    timeline,
  };
}

export function formatEur(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
