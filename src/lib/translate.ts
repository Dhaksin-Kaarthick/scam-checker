import { numbersIn } from "./text";

export const LANGUAGES = {
  "en-IN": "English",
  "hi-IN": "हिन्दी",
  "ta-IN": "தமிழ்",
  "te-IN": "తెలుగు",
  "kn-IN": "ಕನ್ನಡ",
  "ml-IN": "മലയാളം",
  "mr-IN": "मराठी",
  "bn-IN": "বাংলা",
  "gu-IN": "ગુજરાતી",
  "pa-IN": "ਪੰਜਾਬੀ",
  "od-IN": "ଓଡ଼ିଆ",
} as const;
export type Language = keyof typeof LANGUAGES;
export const isLanguage = (value: unknown): value is Language => typeof value === "string" && Object.hasOwn(LANGUAGES, value);

/** The first of these browser languages that Ruko speaks. */
export function pickFrom(wanted: readonly string[]): Language | undefined {
  // Browsers call Odia "or".
  return wanted.map((code) => `${code.split("-")[0].toLowerCase().replace(/^or$/, "od")}-IN`).find(isLanguage);
}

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
