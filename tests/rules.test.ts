import { describe, expect, it } from "vitest";
import { loanCost, termsFrom, type LoanTerms } from "@/lib/loan";
import { runRules } from "@/lib/rules";
import { linesOf, plainBlock } from "@/lib/text";
import { safeTranslate } from "@/lib/translate";
import { levelOf } from "@/lib/verdict";

const loan = (terms: Partial<LoanTerms>): LoanTerms => ({ amount: null, fees: null, payment: null, count: null, period: "month", statedRate: null, ...terms });

describe("levelOf", () => {
  it("needs one strong or three weak likely signs for high", () => {
    expect(levelOf({ secret: 0.7 }, 0)).toBe("high");
    expect(levelOf({ secret: 0.6 }, 0)).toBe("careful");
    expect(levelOf({ threat: 0.9, link_login: 0.9 }, 0)).toBe("careful");
    expect(levelOf({ threat: 0.9, link_login: 0.9, private_contact: 0.9 }, 0)).toBe("high");
  });
  it("lets a rule raise the level even if the model saw nothing", () => {
    expect(levelOf({ secret: 0.01 }, 1)).toBe("careful");
    expect(levelOf({ secret: 0.01 }, 0)).toBe("none");
  });
});

describe("loanCost", () => {
  it("matches a standard reducing loan: 1 lakh, 12% a year, 12 months", () => {
    expect(loanCost(loan({ amount: 100000, payment: 8884.88, count: 12 }))!.yearlyRate).toBeCloseTo(12, 2);
  });
  it("shows that a 20% flat rate with a fee costs far more", () => {
    const cost = loanCost(loan({ amount: 50000, fees: 2500, payment: 5000, count: 12 }))!;
    expect(cost).toMatchObject({ received: 47500, repaid: 60000, extra: 12500 });
    expect(cost.yearlyRate).toBeGreaterThan(44);
    expect(cost.yearlyRate).toBeLessThan(47);
  });
  it("handles a one-week app loan", () => {
    const cost = loanCost(loan({ amount: 5000, fees: 2000, payment: 5000, count: 1, period: "week" }))!;
    expect(cost.yearlyRate).toBeCloseTo((2000 / 3000) * (365 / 7) * 100, 0);
  });
  it("gives 0% when nothing extra is paid, and nothing for missing or impossible numbers", () => {
    expect(loanCost(loan({ amount: 1200, payment: 100, count: 12 }))!.yearlyRate).toBeCloseTo(0, 5);
    expect(loanCost(loan({ amount: 1200, count: 12 }))).toBeNull();
    expect(loanCost(loan({ amount: 1200, fees: 1200, payment: 100, count: 12 }))).toBeNull();
    expect(loanCost(loan({ amount: 1200, payment: 10, count: 12 }))).toBeNull();
    expect(loanCost(loan({ amount: 1200, payment: 700, count: 1.5 }))).toBeNull();
  });
  it("survives bad model output", () => {
    expect(termsFrom("nonsense", "x")).toEqual(loan({}));
    expect(termsFrom({ amount: 999, period: "year" }, "Rs 500")).toEqual(loan({}));
  });
});

describe("text", () => {
  it("finds risky links and apps, and quotes the line", () => {
    expect(runRules("Hello.\nInstall AnyDesk now.")).toMatchObject([{ id: "remote_app_name", quote: "Install AnyDesk now." }]);
    expect(runRules("Go to https://bit.ly/abc")).toHaveLength(1);
    expect(runRules("Your bill of Rs 500 is due on 5 January.")).toEqual([]);
  });
  it("splits Hindi and English without breaking amounts", () => {
    expect(linesOf("पैसे भेजो। अभी करो।")).toEqual(["पैसे भेजो।", "अभी करो।"]);
    expect(linesOf("Pay Rs. 1,250.50 now")).toContain("1,250.50 now");
  });
  it("flattens tables from photos", () => {
    expect(plainBlock("<table><tr><td>EMI</td><td>5,000 &amp; tax</td></tr><tr><td>Months</td><td>12</td></tr></table>")).toBe("EMI | 5,000 & tax\nMonths | 12");
  });
  it("keeps the English when a translation changes a number", async () => {
    expect(await safeTranslate("Call 1930", "ta-IN", async () => "1903 அழைக்கவும்")).toBe("Call 1930");
  });
});
