import { numbersIn } from "./text";

export const PERIODS = { day: 365, week: 365 / 7, fortnight: 365 / 14, month: 12 } as const;
export type Period = keyof typeof PERIODS;

export interface LoanTerms {
  /** The loan amount on paper. */
  amount: number | null;
  /** Fees taken out before the money reaches the borrower. */
  fees: number | null;
  /** Each repayment. */
  payment: number | null;
  /** How many repayments. */
  count: number | null;
  period: Period;
  /** The yearly rate the paper states. */
  statedRate: number | null;
}

export interface LoanCost {
  received: number;
  repaid: number;
  extra: number;
  /** Yearly rate in percent, on the money actually received and still owed. */
  yearlyRate: number;
}

const positive = (n: number | null): n is number => n !== null && Number.isFinite(n) && n > 0;

/** Works out what the loan really costs, or null if a number is missing or impossible. */
export function loanCost({ amount, fees, payment, count, period }: LoanTerms): LoanCost | null {
  if (!positive(amount) || !positive(payment) || !positive(count) || !Number.isInteger(count) || count > 1000) return null;
  if (fees !== null && !(fees >= 0)) return null;
  const received = amount - (fees ?? 0);
  if (received <= 0) return null;
  const repaid = payment * count;
  if (repaid < received) return null;

  // Find the rate per period at which the repayments are worth exactly the money received.
  const worth = (rate: number) => (rate === 0 ? repaid : (payment * (1 - (1 + rate) ** -count)) / rate);
  let low = 0;
  let high = 1;
  while (worth(high) > received && high < 1e6) high *= 2;
  for (let i = 0; i < 100; i++) {
    const middle = (low + high) / 2;
    if (worth(middle) > received) low = middle;
    else high = middle;
  }
  return { received, repaid, extra: repaid - received, yearlyRate: ((low + high) / 2) * PERIODS[period] * 100 };
}

/** Keeps only the terms whose numbers are really in the text. "2 years" also supports 24 months. */
export function termsFrom(raw: unknown, text: string): LoanTerms {
  const data = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const seen = new Set(numbersIn(text).map(Number));
  const read = (key: string) => {
    const value = data[key];
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && seen.has(value) ? value : null;
  };
  const period = typeof data.period === "string" && Object.hasOwn(PERIODS, data.period) ? (data.period as Period) : "month";
  const rawCount = data.count;
  const fromYears = period === "month" && typeof rawCount === "number" && rawCount > 0 && seen.has(rawCount / 12);
  // A loan repaid all at once is one payment, and papers rarely write that "1" down.
  const count = fromYears || rawCount === 1 ? (rawCount as number) : read("count");
  return { amount: read("amount"), fees: read("fees"), payment: read("payment"), count, period, statedRate: read("stated_rate") };
}
