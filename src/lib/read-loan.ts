import type { Decide, Question } from "./check";
import { PERIODS, type LoanTerms, type Period } from "./loan";
import { linesOf, plainDigits } from "./text";
import { POSSIBLE } from "./verdict";

const FIELDS = {
  amount: "Which number is the loan amount (principal) in rupees, before any fees?",
  fees: "Which number is a processing, service, file, insurance or form fee in rupees that is taken out of the loan before the borrower gets it? A late fee is not one",
  payment: "Which number is the amount in rupees of each repayment, instalment or EMI? If the loan is repaid in one go, the full amount to repay",
  count: "Which number says how many repayments there are, or for how many months or years they are paid?",
  statedRate: "Which number is the yearly interest rate in percent? Flat rates count",
} as const;
type Field = keyof typeof FIELDS;

const PERIOD_OPTIONS: Record<Period, string> = {
  day: "Repaid daily",
  week: "Repaid weekly, or in one go after about 7 days",
  fortnight: "Repaid every two weeks, or in one go after about 14 or 15 days",
  month: "Repaid monthly, or in one go after about 30 days",
};

const YEARS = /^\s*-?\s*(years?|yrs?|साल|वर्ष|ஆண்டு|வருட|సంవత్సర|ఏళ్ల|ವರ್ಷ|വർഷ|বছর|વર્ષ|ਸਾਲ|ବର୍ଷ)/i;
const MAX_NUMBERS = 60;

interface Found {
  value: number;
  years: boolean;
  /** The number marked inside its line, so that equal numbers can be told apart. */
  shown: string;
}

export function numbersWithContext(text: string): Found[] {
  return linesOf(plainDigits(text))
    .flatMap((line) =>
      [...line.matchAll(/\d+(?:,\d+)*(?:\.\d+)?/g)].map((m) => {
        const after = line.slice(m.index + m[0].length);
        const before = line.slice(0, m.index);
        return {
          value: Number(m[0].replace(/,/g, "")),
          years: YEARS.test(after),
          shown: `${m[0]}, as in: ${before.slice(-60)}[${m[0]}]${after.slice(0, 60)}`,
        };
      }),
    )
    .slice(0, MAX_NUMBERS);
}

/** Reads loan terms by asking which number in the text is which, so a number can't be made up. */
export async function readLoan(text: string, decide: Decide): Promise<LoanTerms> {
  const numbers = numbersWithContext(text);
  const terms: LoanTerms = { amount: null, fees: null, payment: null, count: null, period: "month", statedRate: null };
  if (!numbers.length) return terms;

  const criteria: Record<string, string> = { none: "The text doesn't state this" };
  numbers.forEach((number, i) => (criteria[`number_${i}`] = number.shown));
  const questions: Record<string, Question> = {
    once: { type: "noul", instructions: "Is the whole loan repaid in one single payment, not in instalments?" },
    period: { type: "choice", instructions: "How often is the loan repaid?", criteria: PERIOD_OPTIONS },
  };
  for (const [field, instructions] of Object.entries(FIELDS)) questions[field] = { type: "choice", instructions, criteria };

  const answers = await decide(text, questions);
  const pick = (id: Field) => {
    const answer = answers[id];
    return answer?.type === "choice" ? numbers[Number(answer.choice.replace("number_", ""))] : undefined;
  };
  for (const field of ["amount", "fees", "payment", "statedRate"] as const) terms[field] = pick(field)?.value ?? null;
  if (answers.period?.type === "choice" && Object.hasOwn(PERIODS, answers.period.choice)) terms.period = answers.period.choice as Period;

  const count = pick("count");
  if (answers.once?.type === "noul" && answers.once.noul >= POSSIBLE) terms.count = 1;
  else if (count) terms.count = count.years ? Math.round(count.value * PERIODS[terms.period]) : count.value;
  return terms;
}
