import { expect, it } from "vitest";
import { isSilent, partsOf, RATE, toWav } from "@/lib/recording";

it("cuts a long recording at a quiet moment, and keeps all of it", () => {
  const samples = new Float32Array(70 * RATE).fill(0.5);
  samples.fill(0, 25 * RATE, 25.5 * RATE); // a pause
  const parts = partsOf(samples);
  expect(parts[0][0]).toBe(0);
  expect(parts[0][1] / RATE).toBeGreaterThanOrEqual(25);
  expect(parts[0][1] / RATE).toBeLessThanOrEqual(25.5);
  expect(parts.at(-1)![1]).toBe(samples.length);
  parts.forEach(([start, end], i) => {
    expect(end - start).toBeLessThanOrEqual(28 * RATE);
    expect(end).toBeGreaterThan(start);
    if (i) expect(start).toBe(parts[i - 1][1]);
  });
});
it("keeps a short recording whole and ignores an empty one", () => {
  expect(partsOf(new Float32Array(RATE))).toEqual([[0, RATE]]);
  expect(partsOf(new Float32Array(0))).toEqual([]);
});
it("knows silence from a faint voice", () => {
  const quiet = new Float32Array(5 * RATE).fill(0.0005);
  expect(isSilent(quiet)).toBe(true);
  quiet.fill(0.02, 2 * RATE, 2.3 * RATE);
  expect(isSilent(quiet)).toBe(false);
});
it("writes a valid WAV", async () => {
  const bytes = new DataView(await toWav(new Float32Array([0, 1, -2])).arrayBuffer());
  expect(bytes.byteLength).toBe(50);
  expect(bytes.getUint32(24, true)).toBe(RATE);
  expect([bytes.getInt16(46, true), bytes.getInt16(48, true)]).toEqual([32767, -32767]);
});
