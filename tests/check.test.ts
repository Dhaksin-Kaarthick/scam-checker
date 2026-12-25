import { describe, expect, it, vi } from "vitest";
import { check, cleanSummary, type Answer, type Services } from "@/lib/check";
import { SIGNS } from "@/lib/signs";

const TEXT = "Dear customer, your account is blocked.\nSend the OTP to 98000 00000 now.";

function fake(yes: Record<string, number>, line = "line_1"): Services {
  return {
    decide: async (_state, questions) => {
      const answers: Record<string, Answer> = {};
      for (const [id, q] of Object.entries(questions))
        answers[id] = q.type === "noul" ? { type: "noul", noul: yes[id] ?? 0.02 } : { type: "choice", choice: line };
      return answers;
    },
    summarise: async () => "It says your account is blocked and wants a code.",
    readLoan: async () => ({ amount: 50000, payment: 5000, count: 12, period: "month" }),
    translate: async (text) => `ta:${text}`,
  };
}

describe("check", () => {
  it("quotes the exact line for a strong sign", async () => {
    const result = await check(TEXT, "en-IN", fake({ secret: 0.95 }));
    expect(result.level).toBe("high");
    expect(result.findings[0]).toEqual({ id: "secret", label: SIGNS.secret.label, quote: "Send the OTP to 98000 00000 now." });
    expect(result.loan).toBeNull();
  });
  it("gives no quote when no line fits", async () => {
    expect((await check(TEXT, "en-IN", fake({ secret: 0.95 }, "none"))).findings[0].quote).toBeNull();
  });
  it("ignores loan signs when the text isn't about a loan", async () => {
    expect((await check(TEXT, "en-IN", fake({ loan_no_rate: 0.99 }))).level).toBe("none");
  });
  it("keeps the warning when finding quotes fails", async () => {
    const services = fake({ secret: 0.95 });
    const first = services.decide;
    services.decide = vi.fn().mockImplementationOnce(first).mockRejectedValueOnce(new Error("busy"));
    const result = await check(TEXT, "en-IN", services);
    expect(result.level).toBe("high");
    expect(result.findings[0].quote).toBeNull();
  });
  it("fails instead of saying nothing was found when an answer is missing", async () => {
    await expect(check(TEXT, "en-IN", { ...fake({}), decide: async () => ({}) })).rejects.toThrow();
  });
  it("still works when the summary fails, and translates labels", async () => {
    const services = { ...fake({ secret: 0.95 }), summarise: async () => Promise.reject(new Error("busy")) };
    const result = await check(TEXT, "ta-IN", services);
    expect(result.summary).toBe("");
    expect(result.findings[0].label).toMatch(/^ta:/);
  });
  it("reads only loan numbers that are in the text", async () => {
    const result = await check("Loan of Rs 50,000. EMI 5,000 for 1 year.", "en-IN", fake({ is_loan: 0.9 }));
    expect(result.loan).toMatchObject({ amount: 50000, payment: 5000, count: 12, fees: null });
  });
});

describe("cleanSummary", () => {
  it("drops invented numbers and reassurance", () => {
    expect(cleanSummary("It wants Rs 900.", "Pay Rs 500")).toBe("");
    expect(cleanSummary("This is a genuine message.", "Pay Rs 500")).toBe("");
    expect(cleanSummary("It wants Rs 500.", "Pay Rs 500")).toBe("It wants Rs 500.");
  });
});
