import { SIGNS } from "./signs";

export type Level = "high" | "careful" | "none";

export const SURE = 0.7;
export const POSSIBLE = 0.5;

/**
 * Turns the probability of each sign into a level.
 * High: one strong sign, or three weaker ones, that are likely.
 * Careful: anything else that is more likely than not, or found by the plain-code rules.
 */
export function levelOf(probabilities: Record<string, number>, ruleHits: number): Level {
  const likely = Object.entries(probabilities).filter(([, p]) => p >= SURE);
  if (likely.some(([id]) => SIGNS[id]?.strong) || likely.length >= 3) return "high";
  if (ruleHits > 0 || Object.values(probabilities).some((p) => p >= POSSIBLE)) return "careful";
  return "none";
}
