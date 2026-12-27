import type { Language } from "@/lib/translate";
import { TRANSLATED } from "./languages";

const en = {
  footer: "Ruko can be wrong. What you check is sent to Sarvam AI, and Ruko doesn't save it. Don't include your own OTP, PIN or card number.",
  examples: ["KYC message", "“CBI” call", "Loan paper", "Ordinary bill"],
  /** Every message an error can show. The server and the helpers send the English one. */
  errors: [
    "Something went wrong. Please try again.",
    "You seem to be offline. Check your connection and try again.",
    "Add the message, or tell me what the caller said.",
    "That is too long to check at once. Please shorten it.",
    "I couldn't hear anything. Please try again.",
    "I couldn't hear any words. Please try again.",
    "I can't use the microphone. Allow it in your browser, or type instead.",
    "That recording is too large. Try a shorter one, up to 4 minutes.",
    "This browser can't open that recording. Try an MP3, M4A, WAV or OGG file.",
    "I couldn't hear any words in that recording. Try a clearer one.",
    "Please choose a JPG or PNG photo.",
    "That photo is empty or too large.",
    "That photo wasn't found.",
    "That file isn't a photo I can open. Try a JPG or PNG.",
    "That photo couldn't be prepared. Try another one.",
    "That photo couldn't be read. Try a sharper one in good light.",
    "I couldn't find any words in that photo. Try a sharper one.",
    "Reading the photo took too long. Please try again.",
    "The paper is long, so only the first part was read. Check the rest separately.",
    "Today's limit for this demo has been reached. Please come back tomorrow.",
    "The Sarvam credits have run out, so live reading is off for now.",
    "Too many requests right now. Wait a minute and try again.",
    "Sarvam couldn't process this. Please try again.",
    "Sarvam took too long to answer. Please try again.",
    "Couldn't reach Sarvam. Please try again.",
  ],
};
export type Extra = typeof en;

export const EXTRA = { "en-IN": en, ...TRANSLATED.extra } satisfies Record<Language, Extra>;

/** The same error in the user's language, or the English one if it isn't listed. */
export function errorIn(language: Language, message: string): string {
  return EXTRA[language].errors[en.errors.indexOf(message)] ?? message;
}
