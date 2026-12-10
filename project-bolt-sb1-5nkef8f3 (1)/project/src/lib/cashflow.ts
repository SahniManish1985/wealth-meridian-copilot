export const CATEGORIES = [
  'Housing/Bills',
  'Groceries',
  'Transport',
  'Dining/Entertainment',
  'Shopping/Misc',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface CashflowInputs {
  monthlyIncome: number;
  fixedBills: number;
  variableSpend: number;
  targetSavings: number;
}

export const DEFAULT_INPUTS: CashflowInputs = {
  monthlyIncome: 6100,
  fixedBills: 2100,
  variableSpend: 1200,
  targetSavings: 2500,
};

export const ALPHA = 0.55;
export const INFLATION_BUFFER = 0.03;

export interface CategoryForecast {
  category: Category;
  current: number;
  forecast: number;
}

export interface ForecastResult {
  categoryForecasts: CategoryForecast[];
  totalPredictedSpend: number;
  investableSurplus: number;
  currentSurplus: number;
}

/** SES forecast per category from a history of monthly totals. */
export function forecastWithSes(
  income: number,
  history: { fixed: number[]; byCategory: Record<Category, number[]> },
): ForecastResult {
  const categoryForecasts: CategoryForecast[] = CATEGORIES.map((cat) => {
    const series = history.byCategory[cat] ?? [];
    const current = series[series.length - 1] ?? 0;
    return {
      category: cat,
      current,
      forecast: sesForecast(series, ALPHA),
    };
  });

  const fixedSeries = history.fixed ?? [];
  const fixedForecast = sesForecast(fixedSeries, ALPHA);
  // Housing/Bills forecast is anchored on the (smoothed) fixed bills figure.
  const housing = categoryForecasts.find((c) => c.category === 'Housing/Bills');
  if (housing) {
    housing.forecast = fixedForecast;
    housing.current = fixedSeries[fixedSeries.length - 1] ?? 0;
  }

  const rawTotal = categoryForecasts.reduce((sum, c) => sum + c.forecast, 0);
  const totalPredictedSpend = rawTotal * (1 + INFLATION_BUFFER);

  return {
    categoryForecasts,
    totalPredictedSpend,
    investableSurplus: income - totalPredictedSpend,
    currentSurplus: income - categoryForecasts.reduce((s, c) => s + c.current, 0),
  };
}

/** One-step-ahead exponential smoothing of a monthly series. */
export function sesForecast(series: number[], alpha: number): number {
  if (series.length === 0) return 0;
  let level = series[0];
  for (let i = 1; i < series.length; i++) {
    level = alpha * series[i] + (1 - alpha) * level;
  }
  return level;
}

/** Forecast from Quick Slider Mode figures: variable spend spread across categories. */
export function forecastFromSliders(inputs: CashflowInputs): ForecastResult {
  const variable = Math.max(inputs.variableSpend, 0);
  // Typical Irish household split of discretionary spend.
  const weights: Record<Category, number> = {
    'Housing/Bills': 0,
    Groceries: 0.35,
    Transport: 0.15,
    'Dining/Entertainment': 0.25,
    'Shopping/Misc': 0.25,
  };

  const categoryForecasts: CategoryForecast[] = CATEGORIES.map((cat) => ({
    category: cat,
    current:
      cat === 'Housing/Bills' ? inputs.fixedBills : Math.round(variable * weights[cat]),
    forecast:
      cat === 'Housing/Bills' ? inputs.fixedBills : Math.round(variable * weights[cat]),
  }));

  const spend = inputs.fixedBills + variable;
  return {
    categoryForecasts,
    totalPredictedSpend: spend * (1 + INFLATION_BUFFER),
    investableSurplus: inputs.monthlyIncome - spend * (1 + INFLATION_BUFFER),
    currentSurplus: inputs.monthlyIncome - spend,
  };
}

/** Forecast from parsed CSV history. */
export function forecastFromCsv(income: number, history: CsvHistory): ForecastResult {
  return forecastWithSes(income, { fixed: history.fixed, byCategory: history.byCategory });
}

export interface CsvHistory {
  fixed: number[];
  byCategory: Record<Category, number[]>;
}

// ---------------------------------------------------------------------------
// CSV parsing (100% client-side)

export interface CsvTx {
  date: Date;
  description: string;
  amount: number; // negative = spend, positive = income
}

export interface CsvParseResult {
  transactions: CsvTx[];
  months: string[]; // sorted 'YYYY-MM' keys
  monthlyFixed: number[];
  monthlyByCategory: Record<Category, number[]>;
  monthlyIncome: number[]; // net income per month (inflows)
  skippedRows: number;
  totalRows: number;
}

function detectDelimiter(line: string): string {
  const commas = (line.match(/,/g) || []).length;
  const semis = (line.match(/;/g) || []).length;
  const tabs = (line.match(/\t/g) || []).length;
  if (tabs > commas && tabs > semis) return '\t';
  return semis > commas ? ';' : ',';
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseAmount(raw: string): number | null {
  if (!raw) return null;
  let s = raw.replace(/[€\s]/g, '');
  let negative = false;
  if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  } else if (s.endsWith('-')) {
    negative = true;
    s = s.slice(0, -1);
  } else if (s.startsWith('(') && s.endsWith(')')) {
    negative = true;
    s = s.slice(1, -1);
  }
  // Revolut style: 1.234,56 or 1,234.56
  if (/,\d{2}$/.test(s) && s.includes('.')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/,\d{2}$/.test(s)) {
    s = s.replace(',', '.');
  }
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? (negative ? -Math.abs(n) : n) : null;
}

function parseDate(raw: string): Date | null {
  if (!raw) return null;
  const s = raw.trim();

  let m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/); // DD/MM/YYYY
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));

  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); // YYYY-MM-DD
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));

  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2})$/); // DD/MM/YY
  if (m) return new Date(2000 + Number(m[3]), Number(m[2]) - 1, Number(m[1]));

  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

const CATEGORY_RULES: [Category, RegExp][] = [
  [
    'Housing/Bills',
    /rent|mortgage|electric|esb|bord\s?g|gas|airtricity|vodafone|eir|three|sky|virgin\s?media|water|utility|council|insurance|home insurance|health insurance|vhi|lyca|phone|broadband|tv|netflix|spotify|subscription|gym|waste|bin|department of social|revenue|tax|dunnes stores energy|prepaypower|pinergy|justly|swifterr|beam\b/i,
  ],
  [
    'Groceries',
    /tesco|dunnes|aldi|lidl|superquin|supervalu|centra|spar|eurospar|mobile home|blake's|butcher|greengroc|bakery|grocer|supermarket|mark and spencer|m&s food|odo?y\s?street|freshlini|londis|applegreen food|day tod?ay|cordell|nolan's|cri cree|carraig donn food/i,
  ],
  [
    'Transport',
    /luas|dublin\s?bus|bus\s?eireann|irish rail|irishrail|train|dart\b|taxi|uber|bolt\b|free now|mytaxi|nifti|gowidy|parking| toll|tolltag|bp\b|applegreen|circle k|maxol|texaco|fuel|petrol|diesel|ev charge|esb ecars|ziggy|frog|charge point|car insurance|motor tax|ncd|nct\b|continental tyres|axa|123\.ie|arachas|carlyle|lea car|cycling|bikes|dublin bikes|leap card|transport for ireland|tfi\b/i,
  ],
  [
    'Dining/Entertainment',
    /restaurant|cafe|coffee|pub|bar\b|guinness| takeaway|takeaway|deli|pizza|burger|kebab|nando|subway|mcdonald|kfc|bur|abokado|camille|oven|chicken|sushi|asian|indian|chinese|dining|brunch|lunch|dinner|breakfast|cinema|odeon|movies@\b|theatre|concert|gig|ticket|eventbrite|ticketmaster|bowling|arcade|golf|pitch ?and ?putt|club\s?(fee|sub)|bingo|lottery|paddy power|bet365|boyle sports|entertainment|steam|playstation|xbox|nintendo|epic games|battle\.net|discord nitro|riot games/i,
  ],
];

export function categorize(description: string): Category {
  for (const [cat, re] of CATEGORY_RULES) {
    if (re.test(description)) return cat;
  }
  return 'Shopping/Misc';
}

export interface ParseCsvOptions {
  /** Column mapping overrides; by default auto-detected. */
  headerMap?: { date: number; description: number; amount: number };
}

/**
 * Parses a bank/Revolut-style CSV. Detects header row and columns; tolerates
 * extra columns (balance, currency, etc.).
 */
export function parseCsv(text: string, options?: ParseCsvOptions): CsvParseResult {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const transactions: CsvTx[] = [];
  let skippedRows = 0;
  let headerMap = options?.headerMap;
  let delimiter: string | null = null;

  const startIdx = lines.length > 0 && looksLikeHeader(lines[0]) ? 1 : 0;
  if (startIdx === 1) {
    delimiter = detectDelimiter(lines[0]);
    headerMap = headerMap ?? mapHeader(lines[0], delimiter);
  }

  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i];
    delimiter = delimiter ?? detectDelimiter(line);
    const cells = splitCsvLine(line, delimiter);

    let dateStr: string;
    let desc: string;
    let amtStr: string;

    if (headerMap) {
      dateStr = cells[headerMap.date] ?? '';
      desc = cells[headerMap.description] ?? '';
      amtStr = cells[headerMap.amount] ?? '';
    } else {
      // Fall back to heuristic: first date-like cell, last numeric cell.
      const dateIdx = cells.findIndex((c) => parseDate(c) !== null);
      if (dateIdx === -1) {
        skippedRows++;
        continue;
      }
      dateStr = cells[dateIdx];
      desc = cells.filter((c, idx) => idx !== dateIdx && c !== '').join(' ');
      const amtIdx =
        cells
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => parseAmount(c) !== null)
          .pop()?.idx ?? -1;
      if (amtIdx === -1) {
        skippedRows++;
        continue;
      }
      amtStr = cells[amtIdx];
    }

    const date = parseDate(dateStr);
    const amount = parseAmount(amtStr);
    if (!date || amount === null) {
      skippedRows++;
      continue;
    }
    transactions.push({ date, description: desc || 'Unknown', amount });
  }

  return summarize(transactions, skippedRows, lines.length - startIdx);
}

function looksLikeHeader(line: string): boolean {
  return /date|posted|description|detail|merchant|amount|value|debit|credit|paid/i.test(line) &&
    parseDate(line.split(/[;,]/)[0]) === null;
}

function mapHeader(headerLine: string, delimiter: string) {
  const cells = splitCsvLine(headerLine, delimiter).map((c) => c.toLowerCase());
  const find = (patterns: RegExp[]) => {
    for (const p of patterns) {
      const idx = cells.findIndex((c) => p.test(c));
      if (idx !== -1) return idx;
    }
    return -1;
  };
  const date = find([/^date$/, /date/, /^posted/, /posted date/, /transaction date/]);
  const description = find([/^description$/, /description/, /merchant/, /detail/, /narrative/]);
  const amount = find([/^amount$/, /^value$/, /amount/, /value/, /debit/, /credit/, /paid/]);
  // If amount column not found, try debit/credit pair is ignored — use first numeric-ish.
  return {
    date: date === -1 ? 0 : date,
    description: description === -1 ? 1 : description,
    amount: amount === -1 ? Math.max(date, description, 2) : amount,
  };
}

function summarize(
  transactions: CsvTx[],
  skippedRows: number,
  totalRows: number,
): CsvParseResult {
  const monthKeys = new Set<string>();
  for (const t of transactions) {
    monthKeys.add(`${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}`);
  }
  const months = Array.from(monthKeys).sort();

  const monthlyFixed: number[] = months.map(() => 0);
  const monthlyIncome: number[] = months.map(() => 0);
  const monthlyByCategory = {} as Record<Category, number[]>;
  for (const cat of CATEGORIES) {
    monthlyByCategory[cat] = months.map(() => 0);
  }

  for (const t of transactions) {
    const key = `${t.date.getFullYear()}-${String(t.date.getMonth() + 1).padStart(2, '0')}`;
    const mi = months.indexOf(key);
    if (mi === -1) continue;
    if (t.amount > 0) {
      monthlyIncome[mi] += t.amount;
      continue;
    }
    const spend = -t.amount;
    const cat = categorize(t.description);
    if (cat === 'Housing/Bills') {
      monthlyFixed[mi] += spend;
    }
    monthlyByCategory[cat][mi] += spend;
  }

  return {
    transactions,
    months,
    monthlyFixed,
    monthlyByCategory,
    monthlyIncome,
    skippedRows,
    totalRows,
  };
}
