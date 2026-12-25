"use client";
import { useId, useState } from "react";
import { loanCost, PERIODS, type LoanTerms, type Period } from "@/lib/loan";
import type { WORDS } from "./words";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const percent = (n: number) => `${n.toLocaleString("en-IN", { maximumFractionDigits: n < 100 ? 1 : 0 })}%`;
const FIELDS = ["amount", "fees", "payment", "count"] as const;

/** Shows the real cost, and works it out again whenever a number is corrected. */
export function LoanCard({ found, words }: { found: LoanTerms; words: (typeof WORDS)["en-IN"] }) {
  const [terms, setTerms] = useState(found);
  const id = useId();
  const cost = loanCost(terms);
  return (
    <section className="loan">
      <h2>{words.loan}</h2>
      {cost ? (
        <dl aria-live="polite">
          <div><dt>{words.received}</dt><dd>{rupees(cost.received)}</dd></div>
          <div><dt>{words.repaid}</dt><dd>{rupees(cost.repaid)}</dd></div>
          <div><dt>{words.extra}</dt><dd>{rupees(cost.extra)}</dd></div>
          <div className="rate">
            <dt>{words.yearly}</dt>
            <dd>{percent(cost.yearlyRate)}</dd>
            {terms.statedRate !== null && <p>{words.stated}: {percent(terms.statedRate)}</p>}
          </div>
        </dl>
      ) : (
        <p aria-live="polite">{words.missing}</p>
      )}
      <p>{words.loanHelp}</p>
      <div className="fields">
        {FIELDS.map((field) => (
          <label key={field} htmlFor={id + field}>
            {words[field]}
            <input
              id={id + field}
              type="number"
              inputMode="decimal"
              min="0"
              value={terms[field] ?? ""}
              onChange={(e) => setTerms({ ...terms, [field]: e.target.value === "" ? null : Number(e.target.value) })}
            />
          </label>
        ))}
        <label htmlFor={`${id}period`}>
          {words.period}
          <select id={`${id}period`} value={terms.period} onChange={(e) => setTerms({ ...terms, period: e.target.value as Period })}>
            {(Object.keys(PERIODS) as Period[]).map((period) => <option key={period} value={period}>{words[period]}</option>)}
          </select>
        </label>
      </div>
    </section>
  );
}
