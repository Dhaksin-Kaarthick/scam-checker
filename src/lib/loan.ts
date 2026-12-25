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

/** What the same money over the same time would cost extra at a yearly rate in percent. */
export function extraAtRate(received: number, count: number, period: Period, yearlyRate: number): number {
  const rate = yearlyRate / 100 / PERIODS[period];
  if (rate <= 0) return 0;
  return (received * rate * count) / (1 - (1 + rate) ** -count) - received;
}
