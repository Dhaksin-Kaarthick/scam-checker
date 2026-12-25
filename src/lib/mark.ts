/** A piece of the user's text, with the numbers of the warnings it shows. */
export interface Piece {
  text: string;
  signs: number[];
}

/** Splits the text at every quoted line, so that it can be marked where it stands. */
export function markText(text: string, quotes: (string | null)[]): Piece[] {
  const spans = new Map<string, { start: number; end: number; signs: number[] }>();
  quotes.forEach((quote, i) => {
    if (!quote) return;
    const start = text.indexOf(quote);
    if (start < 0) return;
    const known = spans.get(quote);
    if (known) known.signs.push(i + 1);
    else spans.set(quote, { start, end: start + quote.length, signs: [i + 1] });
  });
  const pieces: Piece[] = [];
  let at = 0;
  for (const span of [...spans.values()].sort((a, b) => a.start - b.start)) {
    if (span.start < at) continue; // Quotes are whole lines, so they only overlap if a line repeats inside another.
    if (span.start > at) pieces.push({ text: text.slice(at, span.start), signs: [] });
    pieces.push({ text: text.slice(span.start, span.end), signs: span.signs });
    at = span.end;
  }
  if (at < text.length) pieces.push({ text: text.slice(at), signs: [] });
  return pieces;
}
