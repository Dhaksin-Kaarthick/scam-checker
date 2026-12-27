import { labelIn } from "./labels";
import type { LoanTerms } from "./loan";
import { readLoan } from "./read-loan";
import { runRules } from "./rules";
import { isLoanSign, SIGNS } from "./signs";
import { linesOf, numbersIn } from "./text";
import { safeTranslate, type Language, type Translate } from "./translate";
import { CERTAIN, levelOf, POSSIBLE, SURE, type Level } from "./verdict";

export type Question =
  | { type: "noul"; instructions: string; criteria?: { true: string; false: string } }
  | { type: "choice"; instructions: string; criteria: Record<string, string> };
export type Answer = { type: "noul"; noul: number } | { type: "choice"; choice: string };
export type Decide = (state: string, questions: Record<string, Question>) => Promise<Record<string, Answer>>;

export interface Services {
  decide: Decide;
  /** Writes a short plain-English summary. */
  summarise: (text: string) => Promise<string>;
  translate: Translate;
}

export interface Finding {
  id: string;
  label: string;
  /** Copied from the user's text, or null if no single line shows it. */
  quote: string | null;
}

export interface CheckResult {
  level: Level;
  summary: string;
  findings: Finding[];
  loan: LoanTerms | null;
}

/** Shown as empty boxes that the user can fill in. */
const NO_TERMS: LoanTerms = { amount: null, fees: null, payment: null, count: null, period: "month", statedRate: null };

/** A summary may not reassure the user or bring in numbers that aren't in the text. */
export function cleanSummary(summary: string, text: string): string {
  const seen = new Set(numbersIn(text));
  if (numbersIn(summary).some((n) => !seen.has(n))) return "";
  if (/\b(safe|genuine|legit\w*|trustworthy|authentic|harmless|not a scam)\b/i.test(summary)) return "";
  return summary.replace(/\s+/g, " ").trim().slice(0, 600);
}

export async function check(text: string, language: Language, services: Services): Promise<CheckResult> {
  const { decide, summarise, translate } = services;
  const questions: Record<string, Question> = {
    is_loan: {
      type: "noul",
      instructions: "Is this text a loan offer, a loan agreement or a description of a loan the reader may take or has taken?",
    },
  };
  questions.loan_fee = {
    type: "choice",
    instructions: "If this is about a loan, how is a processing, service, file, insurance or similar fee collected before the loan is given?",
    criteria: {
      deducted: "It is cut or deducted from the loan money, so the borrower receives less",
      sent_first: "The borrower must send, deposit or transfer it themselves before the loan is given or released",
      none: "No such fee is mentioned, or how it is collected isn't stated",
    },
  };
  questions.is_advice = {
    type: "noul",
    instructions: "Is this text general safety advice or news about scams, which asks the reader for nothing?",
  };
  for (const [id, sign] of Object.entries(SIGNS)) {
    questions[id] = { type: "noul", instructions: sign.question, criteria: { true: sign.yes, false: sign.no } };
  }

  const summaryTask = summarise(text).catch(() => "");
  const answers = await decide(text, questions);
  const chance = (id: string) => {
    const answer = answers[id];
    // A missing answer must not look like "no warning signs".
    if (answer?.type !== "noul") throw new Error(`Prism gave no answer for ${id}`);
    return answer.noul;
  };

  const isLoan = chance("is_loan") >= POSSIBLE;
  const fee = answers.loan_fee;
  const feeSentFirst = fee?.type !== "choice" || fee.choice === "sent_first";
  const probabilities: Record<string, number> = {};
  for (const [id, sign] of Object.entries(SIGNS)) {
    const possible = (isLoan || !isLoanSign(id)) && (sign.needs?.test(text) ?? true);
    // On a loan paper every warning needs a surer answer: a claim about a lender must be right,
    // and ordinary loan terms can look a little like a scam message.
    if (!possible || (isLoan && chance(id) < SURE)) continue;
    // A fee cut from the loan is a cost, not a "pay first" scam.
    if (id === "pay_first" && isLoan && !feeSentFirst) continue;
    // A claim that names one exact trick must be surer than a general warning.
    if (sign.needsLine && chance(id) < SURE) continue;
    probabilities[id] = chance(id);
  }

  const found = Object.entries(probabilities)
    .filter(([, p]) => p >= POSSIBLE)
    .sort(([, a], [, b]) => b - a)
    .map(([id]) => id);
  // Advice about "digital arrest" names it too. Both answers must agree before the rule is ignored.
  const onlyAdvice = chance("is_advice") >= SURE && chance("fake_police") < 0.3;
  const rules = runRules(text).filter(({ id }) => !(id === "digital_arrest" && onlyAdvice));

  const [quotes, rawSummary, terms] = await Promise.all([
    findQuotes(text, found, decide),
    summaryTask,
    isLoan ? readLoan(text, decide).catch((error) => (console.error("Loan terms weren't read:", error), null)) : null,
  ]);
  // A claim about a loan paper needs a line that shows it. So does an unsure weak sign.
  // Strong message signs are kept without one, to be careful. On a loan paper they must be near
  // certain, because ordinary loan terms can look a little like a scam.
  const kept = found.filter((id) => {
    const sign = SIGNS[id];
    const unsupported = quotes !== null && !quotes[id] && !sign.absent;
    const keep = !unsupported || (!isLoanSign(id) && !sign.needsLine && probabilities[id] >= (isLoan ? CERTAIN : sign.strong ? POSSIBLE : SURE));
    if (!keep) delete probabilities[id];
    return keep;
  });
  const findings: Finding[] = [
    ...kept.map((id) => ({ id, label: SIGNS[id].label, quote: quotes?.[id] ?? null })),
    ...rules,
  ];
  const summary = await safeTranslate(cleanSummary(rawSummary, text), language, translate);
  return {
    level: levelOf(probabilities, rules.length),
    summary,
    findings: findings.map((finding) => ({ ...finding, label: labelIn(language, finding) })),
    loan: isLoan ? (terms ?? NO_TERMS) : null,
  };
}

/** Asks which line shows each sign. The model only picks a line, so a quote can't be made up. Null if asking failed. */
async function findQuotes(text: string, ids: string[], decide: Decide): Promise<Record<string, string> | null> {
  const lines = linesOf(text);
  const wanted = ids.filter((id) => !SIGNS[id].absent);
  if (!wanted.length || !lines.length) return {};
  const criteria: Record<string, string> = { none: "No single line shows this" };
  lines.forEach((line, i) => (criteria[`line_${i}`] = line));
  const questions: Record<string, Question> = {};
  for (const id of wanted) questions[id] = { type: "choice", instructions: `Which line best shows this: ${SIGNS[id].yes}?`, criteria };
  try {
    const answers = await decide(text, questions);
    const quotes: Record<string, string> = {};
    for (const id of wanted) {
      const answer = answers[id];
      const line = answer?.type === "choice" ? lines[Number(answer.choice.replace("line_", ""))] : undefined;
      if (line) quotes[id] = line;
    }
    return quotes;
  } catch {
    return null; // The warning still matters without its quote.
  }
}
