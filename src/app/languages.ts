/** The screen text for the languages added later. Sarvam 105B wrote it, and a test checks its numbers and blanks. */
import bn from "./lang/bn.json";
import gu from "./lang/gu.json";
import hi from "./lang/hi.json";
import kn from "./lang/kn.json";
import ml from "./lang/ml.json";
import mr from "./lang/mr.json";
import od from "./lang/od.json";
import pa from "./lang/pa.json";
import ta from "./lang/ta.json";
import te from "./lang/te.json";

const FILES = { "te-IN": te, "kn-IN": kn, "ml-IN": ml, "mr-IN": mr, "bn-IN": bn, "gu-IN": gu, "pa-IN": pa, "od-IN": od };
type Added = keyof typeof FILES;

/** Takes the same part out of every file. */
function each<T>(part: (file: typeof te) => T): Record<Added, T> {
  return Object.fromEntries(Object.entries(FILES).map(([code, file]) => [code, part(file)])) as Record<Added, T>;
}

export const TRANSLATED = {
  words: each((file) => file.words),
  more: each((file) => file.more),
  result: each(({ result: { high, careful, none } }) => ({ high, careful, none })),
  loanSteps: each((file) => file.result.loanSteps),
  /** The practice message or its explanation, by round. */
  round: (i: number, part: "text" | "why") => each((file) => file.rounds[i][part]),
  extra: { ...each((file) => file.extra), "ta-IN": ta.extra, "hi-IN": hi.extra },
};
