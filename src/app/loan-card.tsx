"use client";
import { useId, useState } from "react";
import { extraAtRate, loanCost, PERIODS, type LoanTerms, type Period } from "@/lib/loan";
import type { Language } from "@/lib/translate";
import { fill, MORE } from "./more-words";
import { WORDS } from "./words";

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const percent = (n: number) => `${n.toLocaleString("en-IN", { maximumFractionDigits: n < 100 ? 1 : 0 })}%`;
const FIELDS = ["amount", "fees", "payment", "count"] as const;

export const EXAMPLE_LOAN: LoanTerms = { amount: 50000, fees: 2500, payment: 5000, count: 12, period: "month", statedRate: 20 };

/** Shows the real cost, and works it out again whenever a number is changed. */
export function LoanCard({ found, language, title, help }: { found: LoanTerms; language: Language; title: string; help: string }) {
  const [terms, setTerms] = useState(found);
  const [bank, setBank] = useState("12");
  const id = useId();
  const words = WORDS[language];
  const more = MORE[language];
  const cost = loanCost(terms);
  const rate = Number(bank);
  const atBank = cost && bank !== "" && rate > 0 && rate <= 100 ? extraAtRate(cost.received, terms.count!, terms.period, rate) : null;
  return (
    <section className="plate loan">
      <h2>{title}</h2>
      {cost ? (
        <div aria-live="polite">
          <div className="rate">
            <p>{words.yearly}</p>
            <strong>{percent(cost.yearlyRate)}</strong>
            {terms.statedRate !== null && <p>{words.stated}: {percent(terms.statedRate)}</p>}
          </div>
          <dl>
            <div><dt>{words.received}</dt><dd>{rupees(cost.received)}</dd><i className="get" style={{ width: `${(100 * cost.received) / cost.repaid}%` }} /></div>
            <div><dt>{words.repaid}</dt><dd>{rupees(cost.repaid)}</dd><i className="pay" /></div>
          </dl>
          <p className="extra">{words.extra}: <b>{rupees(cost.extra)}</b></p>
          {atBank !== null && (
            <p>{cost.extra - atBank >= 1 ? fill(more.bankResult, { rate: bank, bank: rupees(atBank), more: rupees(cost.extra - atBank) }) : fill(more.bankCheaper, { rate: bank })}</p>
          )}
        </div>
      ) : (
        <p aria-live="polite">{words.missing}</p>
      )}
      <p className="help">{help}</p>
      <div className="fields">
        {FIELDS.map((field) => (
          <label key={field} htmlFor={id + field}>
            {words[field]}
            <input id={id + field} type="number" inputMode="decimal" min="0" value={terms[field] ?? ""} onChange={(e) => setTerms({ ...terms, [field]: e.target.value === "" ? null : Number(e.target.value) })} />
          </label>
        ))}
        <label htmlFor={`${id}period`}>
          {words.period}
          <select id={`${id}period`} value={terms.period} onChange={(e) => setTerms({ ...terms, period: e.target.value as Period })}>
            {(Object.keys(PERIODS) as Period[]).map((period) => <option key={period} value={period}>{words[period]}</option>)}
          </select>
        </label>
        <label htmlFor={`${id}bank`}>
          {more.bankRate}
          <input id={`${id}bank`} type="number" inputMode="decimal" min="0" max="100" value={bank} onChange={(e) => setBank(e.target.value)} />
        </label>
      </div>
    </section>
  );
}
