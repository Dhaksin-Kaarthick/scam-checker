import { expect, it } from "vitest";
import { EXAMPLES } from "@/app/words";
import { fill, MORE, ROUNDS } from "@/app/more-words";
import { extraAtRate, loanCost } from "@/lib/loan";
import { markText } from "@/lib/mark";

it("marks quotes in place and loses no text", () => {
  const text = "Hello.\nSend the OTP.\nBye.";
  const pieces = markText(text, ["Send the OTP.", null, "Send the OTP.", "Hello.", "not there"]);
  expect(pieces.map((p) => p.text).join("")).toBe(text);
  expect(pieces.filter((p) => p.signs.length)).toEqual([{ text: "Hello.", signs: [4] }, { text: "Send the OTP.", signs: [1, 3] }]);
  expect(markText(EXAMPLES[0].text, [])).toEqual([{ text: EXAMPLES[0].text, signs: [] }]);
});
it("compares with a bank using the same maths as the loan itself", () => {
  const extra = extraAtRate(47500, 12, "month", 12);
  const cost = loanCost({ amount: 47500, fees: null, payment: (47500 + extra) / 12, count: 12, period: "month", statedRate: null })!;
  expect(cost.yearlyRate).toBeCloseTo(12, 5);
  expect(extraAtRate(1000, 12, "month", 0)).toBe(0);
});
it("has every new text in all three languages, with the same blanks", () => {
  const blanks = (text: unknown) => (String(text).match(/\{\w+\}/g) ?? []).sort().join();
  for (const words of [MORE["ta-IN"], MORE["hi-IN"]])
    for (const [key, value] of Object.entries(MORE["en-IN"])) {
      expect(words[key as keyof typeof words], key).toBeTruthy();
      expect(blanks(words[key as keyof typeof words]), key).toBe(blanks(value));
    }
  for (const round of ROUNDS) expect(Object.values(round.text).concat(Object.values(round.why)).every(Boolean)).toBe(true);
  expect(fill("{n} of {total}", { n: 1, total: 6 })).toBe("1 of 6");
});
