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
  it("drops an unsure weak sign that no line shows, but keeps a strong one", async () => {
    expect((await check(TEXT, "en-IN", fake({ threat: 0.6 }, "none"))).level).toBe("none");
    expect((await check(TEXT, "en-IN", fake({ threat: 0.6 }))).level).toBe("careful");
    expect((await check(TEXT, "en-IN", fake({ secret: 0.6 }, "none"))).level).toBe("careful");
  });
  it("only warns about a new number when a line shows it", async () => {
    expect((await check(TEXT, "en-IN", fake({ family_money: 0.9 }, "none"))).findings).toEqual([]);
    expect((await check(TEXT, "en-IN", fake({ family_money: 0.9 }))).level).toBe("high");
    expect(await check(TEXT, "en-IN", fake({ wrong_transfer: 0.55 }))).toMatchObject({ level: "none", findings: [] });
  });
  it("only warns about call forwarding when the text has a code or says so", async () => {
    const level = async (text: string) => (await check(text, "en-IN", fake({ call_forward: 0.9 }, "line_0"))).level;
    expect(await level("Dial *401*9800012345# to get your parcel.")).toBe("high");
    expect(await level("Forward your calls to 98000 12345 now.")).toBe("high");
    expect(await level("Open Settings, then Call forwarding, to turn it off.")).toBe("none");
    expect(await level("Dial 1930 for help.")).toBe("none");
  });
  it("makes no claim about a loan paper that no line shows", async () => {
    const result = await check(TEXT, "en-IN", fake({ is_loan: 0.9, loan_blank: 0.75 }, "none"));
    expect(result.findings).toEqual([]);
  });
  it("tells a fee cut from the loan apart from one sent first", async () => {
    const ids = async (loanFee: string, p = 0.9) => {
      const services = fake({ is_loan: 0.9, pay_first: p });
      const first = services.decide;
      services.decide = async (state, questions) => {
        const answers = await first(state, questions);
        if (answers.loan_fee) answers.loan_fee = { type: "choice", choice: loanFee };
        return answers;
      };
      return (await check(TEXT, "en-IN", services)).findings.map((f) => f.id);
    };
    expect(await ids("deducted")).toEqual([]);
    expect(await ids("sent_first")).toEqual(["pay_first"]);
    expect(await ids("sent_first", 0.6)).toEqual([]);
  });
  it("needs a line or near certainty for a scam warning on a loan paper", async () => {
    const signs = async (p: number, line: string) => (await check(TEXT, "en-IN", fake({ is_loan: 0.9, big_returns: p }, line))).findings.length;
    expect(await signs(0.75, "none")).toBe(0);
    expect(await signs(0.75, "line_1")).toBe(1);
    expect(await signs(0.95, "none")).toBe(1);
  });
  it("makes no unsure claim about a lender", async () => {
    expect((await check(TEXT, "en-IN", fake({ is_loan: 0.9, loan_change_terms: 0.6 }))).findings).toEqual([]);
    expect((await check(TEXT, "en-IN", fake({ is_loan: 0.9, loan_change_terms: 0.8 }))).findings).toHaveLength(1);
  });
  it("only mentions blank cheques when the paper does", async () => {
    const yes = fake({ is_loan: 0.9, loan_blank: 0.75 }, "line_0");
    expect((await check("Loan with a document charge of Rs 1,000.", "en-IN", yes)).findings).toEqual([]);
    expect((await check("Give 2 signed blank cheques for the loan.", "en-IN", yes)).findings).toHaveLength(1);
  });
  it("doesn't mention a link or number that isn't there", async () => {
    const result = await check("Your account will be blocked today.", "en-IN", fake({ link_login: 0.9, private_contact: 0.9 }, "line_0"));
    expect(result.findings).toEqual([]);
  });
  it("ignores the digital arrest rule only for advice", async () => {
    const text = "Beware of digital arrest scams.";
    expect((await check(text, "en-IN", fake({ is_advice: 0.9 }))).level).toBe("none");
    expect((await check(text, "en-IN", fake({ is_advice: 0.9, fake_police: 0.4 }))).level).toBe("careful");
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
  it("still works when the summary fails, and uses the stored translation of a warning", async () => {
    const services = { ...fake({ secret: 0.95 }), summarise: async () => Promise.reject(new Error("busy")) };
    const result = await check(TEXT, "ta-IN", services);
    expect(result.summary).toBe("");
    expect(result.findings[0].label).toContain("உண்மையான வங்கி இவற்றை ஒருபோதும் கேட்காது");
  });
});

describe("cleanSummary", () => {
  it("drops invented numbers and reassurance", () => {
    expect(cleanSummary("It wants Rs 900.", "Pay Rs 500")).toBe("");
    expect(cleanSummary("This is a genuine message.", "Pay Rs 500")).toBe("");
    expect(cleanSummary("It wants Rs 500.", "Pay Rs 500")).toBe("It wants Rs 500.");
  });
});
