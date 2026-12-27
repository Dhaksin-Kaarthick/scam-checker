import LABELS from "./labels.json";
import type { Language } from "./translate";

/** A warning in the user's language. These are stored, not translated each time, so that a warning can't change its meaning. */
export function labelIn(language: Language, { id, label }: { id: string; label: string }): string {
  return language === "en-IN" ? label : ((LABELS[language] as Record<string, string>)[id] ?? label);
}
