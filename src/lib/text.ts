export const MAX_TEXT = 6000;
const MAX_LINES = 80;

/** Splits a text into short pieces that can be quoted. Every piece is an exact part of the text. */
export function linesOf(text: string): string[] {
  const lines = text
    .split(/\n+|(?<=[.!?।])\s+/)
    .map((line) => line.trim())
    .filter((line) => /[\p{L}\p{N}]/u.test(line));
  return lines.slice(0, MAX_LINES);
}

/** Writes digits such as ५ or ৫ as 5. Every character keeps its place. */
export const plainDigits = (text: string) =>
  // The digits of these scripts sit 128 places apart, starting with the Devanagari ०.
  text.replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g, (digit) => String((digit.charCodeAt(0) - 0x966) % 0x80));

/** Every number in the text, in a comparable form: "1,250.00" and "1250" match. */
export function numbersIn(text: string): string[] {
  const matches = plainDigits(text).normalize("NFKC").match(/\d+(?:,\d+)*(?:\.\d+)?/g) ?? [];
  return matches.map((n) => String(Number(n.replace(/,/g, ""))));
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

/** Turns a block read from a photo, which may hold an HTML table, into plain lines. */
export function plainBlock(html: string): string {
  return html
    .replace(/<\/t[dh]>\s*(?=<t[dh])/gi, " | ")
    .replace(/<\/tr>|<br\s*\/?>|<\/p>|<\/li>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => ENTITIES[name])
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}
