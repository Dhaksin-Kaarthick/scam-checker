"use client";
import { useState } from "react";
import type { Language } from "@/lib/translate";
import { Icon } from "./art";
import { MORE } from "./more-words";

const FIELDS = { amount: "noteAmount", when: "noteWhen", how: "noteHow", ref: "noteRef", who: "noteWho" } as const;
/** In English, because the complaint goes to an office. */
const LINES = { amount: "Amount lost (Rs)", when: "Date and time", how: "Paid by", ref: "Transaction number (UTR)", who: "Their phone number or UPI ID" } as const;
type Field = keyof typeof FIELDS;

export function Paid({ language, checked }: { language: Language; checked: string }) {
  const words = MORE[language];
  const [note, setNote] = useState<Partial<Record<Field, string>>>({});
  const [what, setWhat] = useState(checked);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const filled = (Object.keys(FIELDS) as Field[]).filter((field) => note[field]?.trim());
  const complaint = [
    "Cyber fraud complaint",
    ...filled.map((field) => `${LINES[field]}: ${note[field]!.trim()}`),
    ...(what.trim() ? ["What happened:", what.trim()] : []),
  ].join("\n");
  const empty = !filled.length && !what.trim();

  async function copy() {
    try {
      await navigator.clipboard.writeText(complaint);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }

  return (
    <>
      <section className="plate urgent">
        <h2>{words.paidTitle}</h2>
        <p>{words.paidIntro}</p>
        <div className="pair">
          <a className="button red big" href="tel:1930"><Icon name="phone" />{words.call}</a>
          <a className="button" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">{words.report}</a>
        </div>
        <p className="small">{words.callNote}</p>
        <ol>{words.paidSteps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
      <section className="plate">
        <h2>{words.noteTitle}</h2>
        <p>{words.noteIntro}</p>
        <div className="fields">
          {(Object.keys(FIELDS) as Field[]).map((field) => (
            <label key={field}>
              {words[FIELDS[field]]}
              <input type="text" inputMode={field === "amount" ? "decimal" : undefined} value={note[field] ?? ""} onChange={(e) => { setNote({ ...note, [field]: e.target.value }); setCopied(""); }} />
            </label>
          ))}
        </div>
        <label className="wide">
          {words.noteWhat}
          <textarea rows={4} value={what} onChange={(e) => { setWhat(e.target.value); setCopied(""); }} />
        </label>
        <button type="button" className="button main" disabled={empty} onClick={copy}><Icon name="copy" />{copied === "yes" ? words.copied : words.copy}</button>
        <p role="status" className="small">{copied === "no" && words.copyFailed}</p>
        {copied === "no" && <pre>{complaint}</pre>}
      </section>
    </>
  );
}
