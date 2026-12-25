import { termsFrom, type LoanTerms } from "./loan";
import { runRules } from "./rules";
import { isLoanSign, SIGNS } from "./signs";
import { linesOf, numbersIn } from "./text";
import { safeTranslate, type Language, type Translate } from "./translate";
import { levelOf, POSSIBLE, type Level } from "./verdict";

export type Question =
  | { type: "noul"; instructions: string; criteria?: { true: string; false: string } }
  | { type: "choice"; instructions: string; criteria: Record<string, string> };
export type Answer = { type: "noul"; noul: number } | { type: "choice"; choice: string };
export type Decide = (state: string, questions: Record<string, Question>) => Promise<Record<string, Answer>>;

export interface Services {
  decide: Decide;
  /** Writes a short plain-English summary. */
  summarise: (text: string) => Promise<string>;
  /** Reads loan terms as loose JSON. */
  readLoan: (text: string) => Promise<unknown>;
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

/** A summary may not reassure the user or bring in numbers that aren't in the text. */
export function cleanSummary(summary: string, text: string): string {
  const seen = new Set(numbersIn(text));
  if (numbersIn(summary).some((n) => !seen.has(n))) return "";
  if (/\b(safe|genuine|legit\w*|trustworthy|authentic|harmless|not a scam)\b/i.test(summary)) return "";
  return summary.trim().slice(0, 600);
}

export async function check(text: string, language: Language, services: Services): Promise<CheckResult> {
  const { decide, summarise, readLoan, translate } = services;
  const questions: Record<string, Question> = {
    is_loan: {
      type: "noul",
      instructions: "Is this text a loan offer, a loan agreement or a description of a loan the reader may take or has taken?",
    },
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
  const probabilities: Record<string, number> = {};
  for (const id of Object.keys(SIGNS)) if (isLoan || !isLoanSign(id)) probabilities[id] = chance(id);

  const found = Object.entries(probabilities)
    .filter(([, p]) => p >= POSSIBLE)
    .sort(([, a], [, b]) => b - a)
    .map(([id]) => id);
  const rules = runRules(text);

  const [quotes, rawSummary, rawLoan] = await Promise.all([
    findQuotes(text, found, decide),
    summaryTask,
    isLoan ? readLoan(text).catch(() => null) : null,
  ]);
  const findings: Finding[] = [
    ...found.map((id) => ({ id, label: SIGNS[id].label, quote: quotes[id] ?? null })),
    ...rules,
  ];
  const [summary, ...labels] = await Promise.all(
    [cleanSummary(rawSummary, text), ...findings.map((f) => f.label)].map((part) => safeTranslate(part, language, translate)),
  );
  return {
    level: levelOf(probabilities, rules.length),
    summary,
    findings: findings.map((finding, i) => ({ ...finding, label: labels[i] })),
    loan: isLoan ? termsFrom(rawLoan, text) : null,
  };
}

/** Asks which line shows each sign. The model only picks a line, so a quote can't be made up. */
async function findQuotes(text: string, ids: string[], decide: Decide): Promise<Record<string, string>> {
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
    return {}; // The warning still matters without its quote.
  }
}
