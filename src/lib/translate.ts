import { numbersIn } from "./text";

export const LANGUAGES = { "en-IN": "English", "ta-IN": "தமிழ்", "hi-IN": "हिन्दी" } as const;
export type Language = keyof typeof LANGUAGES;
export const isLanguage = (value: unknown): value is Language => typeof value === "string" && Object.hasOwn(LANGUAGES, value);

export type Translate = (text: string, language: Language) => Promise<string>;

/** Translates, but keeps the English if the call fails or any number changed on the way. */
export async function safeTranslate(text: string, language: Language, translate: Translate): Promise<string> {
  if (language === "en-IN" || !text) return text;
  try {
    const translated = await translate(text, language);
    const same = numbersIn(translated).sort().join("|") === numbersIn(text).sort().join("|");
    return translated && same ? translated : text;
  } catch {
    return text;
  }
}
