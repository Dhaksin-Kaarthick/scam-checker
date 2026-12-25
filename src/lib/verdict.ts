import { SIGNS } from "./signs";

export type Level = "high" | "careful" | "none";

export const SURE = 0.7;
/** Needed for a scam warning on a loan paper when no line supports it. */
export const CERTAIN = 0.9;
export const POSSIBLE = 0.5;

/**
 * Turns the probability of each sign into a level.
 * High: one strong sign, three weaker ones, or a rushed threat together with a link or a
 * private number, that are likely.
 * Careful: anything else that is more likely than not, or found by the plain-code rules.
 */
export function levelOf(probabilities: Record<string, number>, ruleHits: number): Level {
  const likely = Object.entries(probabilities).filter(([, p]) => p >= SURE);
  const has = (id: string) => (probabilities[id] ?? 0) >= SURE;
  const rushed = has("threat") && (has("link_login") || has("private_contact"));
  if (likely.some(([id]) => SIGNS[id]?.strong) || likely.length >= 3 || rushed) return "high";
  if (ruleHits > 0 || Object.values(probabilities).some((p) => p >= POSSIBLE)) return "careful";
  return "none";
}
