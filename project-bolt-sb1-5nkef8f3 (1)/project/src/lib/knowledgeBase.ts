export interface KnowledgeEntry {
  topic: string;
  keywords: string[];
  question: string;
  answer: string;
  sources: string[];
}

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    topic: 'cgt_exemption',
    keywords: [
      '€1,270', '1270', 'exemption', 'annual exempt', 'allowance', 'cg exemption',
    ],
    question: 'How does the €1,270 CGT exemption work?',
    answer: `Ireland gives every individual a **tax-free CGT allowance of €1,270 per person, per tax year**. It works like this:

**The basics**
- The first €1,270 of your total taxable capital gains in a tax year is free of Capital Gains Tax.
- The 33% CGT rate applies only to gains above that amount.
- It is a personal allowance — it cannot be transferred between spouses, and it resets every tax year (January–December). Unused allowance is lost; it does not roll over.

**A worked example**
- You sell shares for a €3,270 gain in 2026.
- First €1,270 is exempt, leaving €2,000 taxable.
- CGT due: €2,000 × 33% = **€660**.

**Two important traps**
1. **Losses are set against gains BEFORE the exemption is applied.** You cannot use losses to preserve the exemption for later years — if losses wipe out all your gains, the €1,270 is simply unused and lost for that year.
2. **The exemption never reduces a gain to a loss.** It only zeroes tax on gains up to €1,270; it cannot create a refund.

**Payment deadlines** — CGT on disposals made in the first 11 months of the year is due by 15 December that year ("pay and file"); December disposals fall due the following 31 October.`,
    sources: ['Revenue Commissioners — Capital Gains Tax (CGT1)', 'Finance Act thresholds'],
  },
  {
    topic: 'deemed_disposal',
    keywords: [
      'deemed disposal', '8 year', 'eight year', 'etf', 'exit tax', '41%', '38%',
      'offshore fund',
    ],
    question: 'ETF 8-year Deemed Disposal explained',
    answer: `Ireland treats most ETFs held by individuals as **"foreign insurance policies" / offshore funds**, taxed under a special regime that is very different from shares.

**The 8-year Deemed Disposal**
- On **31 December of the 8th year** after you buy an ETF, the law pretends you sold and instantly rebought the entire holding.
- Any unrealised gain at that point is taxed at **Exit Tax — 41% if you are a higher-rate taxpayer, 20% at the standard rate** — even though you received no cash.
- You then get a "rebase": your cost basis resets to the deemed-disposal value, so you are not taxed on that gain again when you finally sell.

**Ongoing tax treatment**
- There is **no annual CGT exemption** (no €1,270 allowance) for ETFs.
- Dividends from accumulating ETFs are taxed as income in the year they arise (41%/20% depending on your rate).
- No loss relief: ETF losses generally cannot be offset against other capital gains.

**Note on rates:** recent Finance Acts have moved to align the Exit Tax rate with the 33% CGT rate for some fund disposals from 2025 onward — the 41% rate still applies to older holdings and income distributions. Always check the rate for your specific holding year.

**Why this matters for compounding:** a deemed disposal forces a tax payment mid-journey, and the money used to pay it cannot stay invested. Over 20–30 years this "tax drag" can materially reduce your final portfolio versus an equivalent CGT-taxed asset where tax is only ever paid on disposal.`,
    sources: [
      'Revenue — Taxation of Foreign Insurance Policies (Life Assurance/Offshore Funds)',
      'Finance Act 2006 s.607B (deemed disposal)',
    ],
  },
  {
    topic: 'fifo',
    keywords: [
      'fifo', 'share matching', 'matching rules', 'selling shares', 'which shares',
      'bed and breakfast', 'same day', 'pool',
    ],
    question: 'How does the FIFO rule apply when selling shares?',
    answer: `When you sell shares you bought at different times and prices, Irish Revenue uses a strict **share matching (identification) order** to work out your cost basis. The order is:

1. **Same day** — shares acquired on the same day as the disposal.
2. **Within the next 30 days ("bed and breakfast" rule)** — shares you acquire in the 30 days AFTER the sale. This closes the loophole of selling to harvest a loss and rebuying immediately.
3. **FIFO (First In, First Out)** — everything else is matched to your OLDEST pooled holding first.
4. **March 1973+ pooling** — older acquisitions are pooled into a single average cost.

**A FIFO example**
- Jan 2020: buy 100 shares at €10 (cost €1,000)
- Jan 2024: buy 100 shares at €20 (cost €2,000)
- Mar 2024: sell 100 shares at €25

FIFO matches the sale to the 2020 lot: gain = €2,500 − €1,000 = **€1,500**, taxed at 33% (subject to your annual exemption).

**Practical consequences**
- In a rising market, FIFO front-loads gains onto old, cheap lots — often the highest-taxed outcome.
- You cannot pick your cheapest lot ("specific identification") unless you sell the entire holding.
- The 30-day rule means a genuine "sell and rebuy" must wait more than 30 days to be recognised for loss relief purposes.`,
    sources: ['Revenue — CGT: Share identification rules (SP DWT/1/89)', 'TCGA 1975 s.57'],
  },
  {
    topic: 'crypto',
    keywords: ['crypto', 'bitcoin', 'btc', 'ethereum', 'coin', 'token', 'nft', 'virtual asset'],
    question: 'Crypto tax rules in Ireland',
    answer: `Revenue treats cryptocurrency as an **asset, not currency** — so most disposals trigger Capital Gains Tax.

**When CGT applies (33% rate, €1,270 annual exemption)**
- Selling crypto for euro or any other currency.
- Trading one crypto for another (BTC → ETH is a disposal of the BTC).
- Spending crypto on goods or services.
- Gifting crypto (market value at the date of the gift becomes the proceeds).

**Key points**
- **FIFO applies** to crypto lots exactly as it does to shares, including the 30-day bed-and-breakfast rule.
- **Every trade is a taxable event.** Swapping Bitcoin for Ethereum realises a gain/loss on the Bitcoin, even with no euro involved.
- **Losses are real** and can offset other crypto gains, and other capital gains — but only if properly recorded and claimed.
- **Mining and staking rewards** are generally taxed as **income** (20%/40% + USC/PRSI) at market value when received, not as capital gains.
- **Conversion to euro is not the trigger** — the disposal is. You owe tax even if the proceeds stay on the exchange.

**Record-keeping:** you must keep records of every transaction (date, amount, EUR value at transaction time, fees). Revenue requires conversions at the EUR market value on the transaction date.`,
    sources: ['Revenue — Tax Treatment of Virtual/Ancillary Crypto-Asset Transactions', 'eBrief No. 187'],
  },
  {
    topic: 'dirt',
    keywords: ['dirt', 'deposit interest', 'savings tax', '33% savings', 'deposit tax'],
    question: 'DIRT — tax on deposit interest explained',
    answer: `**DIRT (Deposit Interest Retention Tax)** applies to interest earned on deposit accounts in Irish banks and building societies.

- **Rate: 33%**, in line with CGT.
- The bank **deducts DIRT automatically** before paying your interest — you do not file anything for ordinary Irish deposit accounts, and the interest does not go on your income tax return.
- DIRT is a final tax for most people; you cannot reclaim it against your income tax rate.

**Foreign accounts are different**
- Interest from non-Irish accounts is **not** subject to DIRT. You must declare it yourself and pay tax at your **marginal income tax rate (20% or 40%)** plus PRSI and the USC.

**Why it matters for a savings strategy**
- On a 4% gross rate, DIRT leaves you with about 2.68% net.
- There is no annual exemption for deposit interest — the 33% applies to every euro of interest.
- State Savings products (Prize Bonds, Savings Certificates) are exempt from DIRT entirely, which can make them competitive after tax.`,
    sources: ['Revenue — Deposit Interest Retention Tax (DIRT)'],
  },
];

const FALLBACK_ANSWER = `I can help with the core Irish tax rules I have verified in my knowledge base:

- **ETF 8-year Deemed Disposal & Exit Tax** — how the 41%/38% charge works on unrealised gains every 8 years.
- **CGT at 33% with the €1,270 annual exemption** for direct stocks and investment trusts.
- **FIFO share-matching rules** and the 30-day "bed and breakfast" rule.
- **Crypto CGT** — every trade is a disposal, taxed at 33%.
- **DIRT at 33%** on deposit interest.

Try one of the starter questions below, or ask about any of those topics and I will give you the details, worked examples, and the deadlines that apply.`;

export function matchQuestion(input: string): KnowledgeEntry | null {
  const normalized = input.toLowerCase();
  let best: { entry: KnowledgeEntry; score: number } | null = null;

  for (const entry of KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw.toLowerCase())) score += kw.length > 3 ? 2 : 1;
    }
    // bonus for matching the canonical question words
    const qWords = entry.question.toLowerCase().split(/\W+/);
    for (const w of qWords) {
      if (w.length > 4 && normalized.includes(w)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }
  return best ? best.entry : null;
}

export function getFallback(): string {
  return FALLBACK_ANSWER;
}

export function answerFor(entry: KnowledgeEntry | null): { text: string; topic: string } {
  if (!entry) return { text: FALLBACK_ANSWER, topic: 'fallback' };
  return { text: entry.answer, topic: entry.topic };
}
