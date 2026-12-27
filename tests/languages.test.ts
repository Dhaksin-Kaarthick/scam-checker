import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { errorIn, EXTRA } from "@/app/extra-words";
import { MORE, ROUNDS } from "@/app/more-words";
import { EXAMPLES, RESULT, stepsFor, WORDS } from "@/app/words";
import LABELS from "@/lib/labels.json";
import { RULES, runRules } from "@/lib/rules";
import { numbersWithContext } from "@/lib/read-loan";
import { SIGNS } from "@/lib/signs";
import { numbersIn } from "@/lib/text";
import { isLanguage, LANGUAGES, pickFrom, type Language } from "@/lib/translate";

const CODES = Object.keys(LANGUAGES) as Language[];
const flat = (value: unknown): string[] => (typeof value === "string" ? [value] : Object.entries(value as object).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })).flatMap(([, part]) => flat(part)));
const screen = (code: Language) => [
  ...[WORDS[code], RESULT[code], stepsFor({ level: "high", loan: {}, findings: [] }, code), EXTRA[code], ROUNDS.map((r) => [r.text[code], r.why[code]])].flatMap(flat),
  // The number of rounds may be written as a word.
  ...flat({ ...MORE[code], practiseIntro: "" }),
];

it.each(CODES)("%s has every text, with the same numbers and blanks as the English", (code) => {
  const english = screen("en-IN");
  const texts = screen(code);
  expect(texts).toHaveLength(english.length);
  texts.forEach((text, i) => {
    expect(text === "", english[i]).toBe(english[i] === "");
    expect(text.match(/\{\w+\}/g)?.sort(), english[i]).toEqual(english[i].match(/\{\w+\}/g)?.sort());
  });
  // Helpline, amounts and codes must never change in translation.
  const important = (list: string[]) => list.map((text) => numbersIn(text).filter((n) => Number(n) > 10).sort());
  expect(important(texts)).toEqual(important(english));
  expect(EXTRA[code].examples).toHaveLength(EXAMPLES.length);
});

it("lists every error the user can see", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !file.includes("extra-words"));
  const shown = files.flatMap((file) => [...readFileSync(`src/${file}`, "utf8").matchAll(/(?:bad|Error|error:)\(? ?"([A-Z][^"]+)"/g)].map((m) => m[1]));
  // These need a broken request or a broken setup, not something a user does.
  const internal = ["There is nothing to read aloud.", "Please choose a language.", "Please choose the language on the paper.", "The Sarvam API key is missing or not accepted."];
  expect(shown.length).toBeGreaterThan(20);
  for (const message of shown) if (!internal.includes(message)) expect(EXTRA["en-IN"].errors, message).toContain(message);
  expect(errorIn("te-IN", "That photo wasn't found.")).toMatch(/[ఁ-౿]/);
  expect(errorIn("te-IN", "Something new")).toBe("Something new");
});

it("knows the words that some warnings need, in every script", () => {
  const link = ["लिंक", "லிங்க்", "లింక్", "ಲಿಂಕ್", "ലിങ്ക്", "লিংক", "લિંક", "ਲਿੰਕ", "ଲିଙ୍କ୍"];
  const cheque = ["चेक", "செக்", "చెక్కులు", "ಚೆಕ್", "ചെക്ക്", "চেক", "ચેક", "ਚੈੱਕ", "ଚେକ୍"];
  for (const word of link) expect(SIGNS.link_login.needs!.test(word), word).toBe(true);
  for (const word of cheque) expect(SIGNS.loan_blank.needs!.test(word), word).toBe(true);
  for (const number of ["98000 33333", "९८०००३३३३३", "৯৮০০০৩৩৩৩৩", "౯౮౦౦౦౩౩౩౩౩"]) expect(SIGNS.private_contact.needs!.test(number), number).toBe(true);
  for (const text of ["ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್", "ডিজিটাল অ্যারেস্ট", "ਡਿਜੀਟਲ ਅਰੈਸਟ"]) expect(runRules(text), text).toHaveLength(1);
});

it("reads digits written in Indian scripts", () => {
  expect(numbersIn("৩,৫০০ ५० ౧౨ ൯ ௭ ૮.૫")).toEqual(["3500", "50", "12", "9", "7", "8.5"]);
  expect(numbersWithContext("ঋণ ৫০,০০০ টাকা, ২ বছর").map((n) => [n.value, n.years])).toEqual([[50000, false], [2, true]]);
});

it("picks the browser's language if Ruko speaks it", () => {
  expect(pickFrom(["fr-FR", "te", "en-US"])).toBe("te-IN");
  expect(pickFrom(["or-IN"])).toBe("od-IN");
  expect(pickFrom(["en-US"])).toBe("en-IN");
  expect(pickFrom(["fr"])).toBeUndefined();
  expect(isLanguage("od-IN")).toBe(true);
});

it("has every warning in every language", () => {
  const ids = [...Object.keys(SIGNS), ...RULES.map((rule) => rule.id)].sort();
  expect(Object.keys(LABELS).sort()).toEqual(CODES.filter((code) => code !== "en-IN").sort());
  for (const [code, labels] of Object.entries(LABELS)) {
    expect(Object.keys(labels).sort(), code).toEqual(ids);
    // Apart from these names, each warning is written in its own script.
    for (const label of Object.values(labels)) expect(label.replace(/OTP|PIN|APK/g, ""), code).not.toMatch(/[A-Za-z]/);
  }
});
