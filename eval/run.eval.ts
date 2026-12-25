import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { check } from "@/lib/check";
import { services } from "@/lib/sarvam";
import { SETS, type Case } from "./cases";

const set = process.env.SET ?? "1";

async function score(item: Case) {
  const seen: Record<string, number> = {};
  const result = await check(item.text, "en-IN", {
    ...services,
    decide: async (state, questions) => {
      const answers = await services.decide(state, questions);
      for (const [id, a] of Object.entries(answers)) if (a.type === "noul" && a.noul >= 0.3) seen[id] = Math.round(a.noul * 100);
      return answers;
    },
  });
  const wrongTerms = Object.entries(item.terms ?? {}).filter(([key, value]) => result.loan?.[key as keyof typeof result.loan] !== value).map(([key]) => key);
  return { item, result, seen, wrongTerms, terms: Object.keys(item.terms ?? {}).length };
}

it(`scores set ${set}`, async () => {
  const queue = [...SETS[set]];
  const rows: Awaited<ReturnType<typeof score>>[] = [];
  await Promise.all(Array.from({ length: 8 }, async () => { for (let item; (item = queue.shift()); ) rows.push(await score(item)); }));
  const order = SETS[set].map((c) => c.name);
  rows.sort((a, b) => order.indexOf(a.item.name) - order.indexOf(b.item.name));
  const of = (kind: Case["kind"]) => rows.filter((r) => r.item.kind === kind);
  const count = (list: typeof rows, ...levels: string[]) => `${list.filter((r) => levels.includes(r.result.level)).length} of ${list.length}`;
  const report = [
    `# Set ${set}`, "", "Live Sarvam results on made-up messages.", "",
    `- Scams that got a warning: ${count(of("scam"), "high", "careful")} (high risk: ${count(of("scam"), "high")})`,
    `- Bad loans that got a warning: ${count(of("loan"), "high", "careful")}`,
    `- Genuine messages with no false alarm: ${count(of("ok"), "none")}`,
    `- Loan details read correctly: ${rows.reduce((n, r) => n + r.terms - r.wrongTerms.length, 0)} of ${rows.reduce((n, r) => n + r.terms, 0)}`,
    "", "| Message | Kind | Result | Signs shown | Quoted | Summary | Loan errors |", "|---|---|---|---|---|---|---|",
    ...rows.map(({ item, result, wrongTerms }) => `| ${item.name} | ${item.kind} | ${result.level} | ${result.findings.map((f) => f.id).join(", ")} | ${result.findings.filter((f) => f.quote).length}/${result.findings.length} | ${result.summary ? "yes" : "dropped"} | ${wrongTerms.join(", ")} |`),
  ].join("\n");
  writeFileSync(`eval/set-${set}.md`, `${report}\n`);
  console.info(report);
  writeFileSync(`eval/details-${set}.log`, rows.map((r) => `${r.item.name}: ${JSON.stringify(r.seen)} | ${r.result.summary}${r.wrongTerms.length ? ` | ${JSON.stringify(r.result.loan)}` : ""}`).join("\n"));
  expect(rows).toHaveLength(SETS[set].length);
});
