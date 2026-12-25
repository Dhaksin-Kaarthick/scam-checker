import { expect, it } from "vitest";
import { RESULT, stepsFor } from "@/app/words";

it("gives loan advice only when nothing looks like a scam message", () => {
  const loan = {};
  expect(stepsFor({ level: "high", loan, findings: [{ id: "loan_blank" }] }, "en-IN")[0]).toMatch(/sign/);
  expect(stepsFor({ level: "high", loan, findings: [{ id: "loan_blank" }, { id: "pay_first" }] }, "en-IN")).toBe(RESULT["en-IN"].high.steps);
  expect(stepsFor({ level: "none", loan: null, findings: [] }, "en-IN")).toBe(RESULT["en-IN"].none.steps);
});
