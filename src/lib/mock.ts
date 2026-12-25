import type { Answer, Decide } from "./check";
import type { Language } from "./translate";

/** Keyword stand-in for Prism, only for trying the screen without a key. */
const WORDS: Record<string, RegExp> = {
  is_loan: /loan|EMI/i,
  secret: /(send|share|tell|give).{0,30}(OTP|PIN|password)/i,
  pay_first: /pay .{0,60}(to receive|to release|to get|before)|processing fee .{0,30}first/i,
  fake_police: /arrest|CBI/i,
  threat: /blocked|today|within \d+ hours/i,
  link_login: /https?:|click/i,
  loan_phone_access: /contacts|photos/i,
  loan_penalty: /per day|daily/i,
  amount: /loan amount[^\[]*\[/i,
  fees: /processing fee[^\[]*\[/i,
  payment: /EMI: Rs \[/i,
  count: /for \[/i,
  statedRate: /interest[^\[]*\[/i,
  period: /monthly/i,
};

export const decide: Decide = async (state, questions) => {
  const answers: Record<string, Answer> = {};
  for (const [id, question] of Object.entries(questions)) {
    const pattern = WORDS[id];
    if (question.type === "noul") answers[id] = { type: "noul", noul: pattern?.test(state) ? 0.93 : 0.04 };
    else answers[id] = { type: "choice", choice: Object.entries(question.criteria).find(([, line]) => pattern?.test(line))?.[0] ?? "none" };
  }
  return answers;
};

export const summary = "This is a made-up summary, because the app is running in test mode.";
export const photoText = "QuickRupee personal loan\nLoan amount: Rs 50,000\nProcessing fee: Rs 2,500, taken from the loan\nInterest: 20% flat per year\nEMI: Rs 5,000 for 12 months\nLate payment charge: Rs 200 per day\nThe app may read your contacts and photos.";
export const translate = (text: string, language: Language) => `[${language.slice(0, 2)}] ${text}`;

/** A tenth of a second of silent WAV audio. */
export function silence(): string {
  const wav = Buffer.alloc(44 + 1600);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + 1600, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(1600, 40);
  return wav.toString("base64");
}
