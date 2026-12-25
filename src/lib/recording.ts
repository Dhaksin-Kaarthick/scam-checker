/** Saaras takes up to 30 seconds at a time. */
export const RATE = 16_000;
const LONGEST = 28 * RATE;
/** A cut is made at the quietest moment in the last few seconds of a part, so that words stay whole. */
const SEARCH = 6 * RATE;
const WINDOW = RATE / 10;

/** Where to cut a recording, as [start, end) positions. The parts cover all of it. */
export function partsOf(samples: Float32Array): [number, number][] {
  const parts: [number, number][] = [];
  let start = 0;
  while (samples.length - start > LONGEST) {
    let cut = start + LONGEST;
    let quietest = Infinity;
    for (let at = start + LONGEST - SEARCH; at + WINDOW <= start + LONGEST; at += WINDOW) {
      let loudness = 0;
      for (let i = at; i < at + WINDOW; i++) loudness += samples[i] * samples[i];
      if (loudness <= quietest) {
        quietest = loudness;
        cut = at + WINDOW / 2;
      }
    }
    parts.push([start, cut]);
    start = cut;
  }
  if (samples.length > start) parts.push([start, samples.length]);
  return parts;
}

/** True if nothing is as loud as a faint voice. Given silence, Saaras can make up a word. */
export function isSilent(samples: Float32Array): boolean {
  for (let at = 0; at < samples.length; at += WINDOW) {
    const part = samples.subarray(at, at + WINDOW);
    if (Math.sqrt(part.reduce((sum, s) => sum + s * s, 0) / part.length) > 0.004) return false;
  }
  return true;
}

/** 16-bit mono WAV. */
export function toWav(samples: Float32Array): Blob {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const word = (at: number, text: string) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  word(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  word(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  word(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([view.buffer], { type: "audio/wav" });
}
