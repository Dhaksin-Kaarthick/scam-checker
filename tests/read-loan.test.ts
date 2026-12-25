import { expect, it } from "vitest";
import type { Answer, Decide } from "@/lib/check";
import { numbersWithContext, readLoan } from "@/lib/read-loan";

const decide = (picks: Record<string, string>, once = 0.1): Decide => async (_state, questions) =>
  Object.fromEntries(
    Object.entries(questions).map(([id, q]): [string, Answer] => [id, q.type === "noul" ? { type: "noul", noul: once } : { type: "choice", choice: picks[id] ?? "none" }]),
  );

it("lists each number with its place in the line", () => {
  const found = numbersWithContext("Loan of Rs 1,50,000. EMI 8,000 for 2 years.");
  expect(found.map((n) => [n.value, n.years])).toEqual([[150000, false], [8000, false], [2, true]]);
  expect(found[1].shown).toContain("EMI [8,000]");
});
it("turns years into repayments and leaves missing terms empty", async () => {
  const terms = await readLoan("Loan of Rs 1,50,000. EMI 8,000 for 2 years.", decide({ amount: "number_0", payment: "number_1", count: "number_2", period: "month" }));
  expect(terms).toEqual({ amount: 150000, fees: null, payment: 8000, count: 24, period: "month", statedRate: null });
});
it("counts a loan repaid in one go as one repayment, not 7", async () => {
  const terms = await readLoan("Loan 5,000. Repay 5,000 after 7 days.", decide({ amount: "number_0", payment: "number_1", count: "number_2", period: "week" }, 0.9));
  expect(terms).toMatchObject({ count: 1, period: "week" });
});
it("handles a text with no numbers", async () => {
  expect((await readLoan("A loan offer.", decide({}))).amount).toBeNull();
});
