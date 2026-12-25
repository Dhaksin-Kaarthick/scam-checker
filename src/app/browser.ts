/** Small helpers that only run in the browser. */
import { isSilent, partsOf, RATE, toWav } from "@/lib/recording";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new Error("You seem to be offline. Check your connection and try again.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error ?? "Something went wrong. Please try again.");
  return body as T;
}

export const sendJson = <T>(path: string, body: object) =>
  api<T>(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const MAX_MINUTES = 4;

/** Turns a call recording or voice note into text, a part at a time. */
export async function readRecording(file: File, onProgress: (done: number, total: number) => void): Promise<{ text: string; shortened: boolean }> {
  if (file.size > 40 * 1024 * 1024) throw new Error("That recording is too large. Try a shorter one, up to 4 minutes.");
  const context = new OfflineAudioContext(1, 1, RATE);
  const sound = await file.arrayBuffer().then((data) => context.decodeAudioData(data)).catch(() => {
    throw new Error("This browser can't open that recording. Try an MP3, M4A, WAV or OGG file.");
  });
  // Both sides of a call can be on separate channels, so they are mixed.
  const samples = new Float32Array(sound.length);
  for (let channel = 0; channel < sound.numberOfChannels; channel++) {
    const data = sound.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] += data[i] / sound.numberOfChannels;
  }
  const limit = MAX_MINUTES * 60 * RATE;
  const kept = samples.subarray(0, limit);
  const parts = partsOf(kept).filter(([start, end]) => !isSilent(kept.subarray(start, end)));
  const texts: string[] = [];
  let next = 0;
  let done = 0;
  onProgress(0, parts.length);
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < parts.length) {
        const i = next++;
        const form = new FormData();
        form.set("audio", toWav(kept.subarray(...parts[i])), "part.wav");
        form.set("part", "1");
        texts[i] = (await api<{ text: string }>("/api/listen", { method: "POST", body: form })).text;
        onProgress(++done, parts.length);
      }
    }),
  );
  const text = texts.filter(Boolean).join("\n");
  if (!text) throw new Error("I couldn't hear any words in that recording. Try a clearer one.");
  return { text, shortened: samples.length > limit };
}

/** Redraws a picture as an upright JPEG that is small enough to upload. */
export async function toPage(source: string, quarterTurns = 0): Promise<Blob> {
  const image = new Image();
  image.src = source;
  await image.decode().catch(() => {
    throw new Error("That file isn't a photo I can open. Try a JPG or PNG.");
  });
  const scale = Math.min(1, 2000 / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.round(image.naturalWidth * scale);
  const height = Math.round(image.naturalHeight * scale);
  const sideways = quarterTurns % 2 === 1;
  const canvas = document.createElement("canvas");
  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((quarterTurns * Math.PI) / 2);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  if (!blob) throw new Error("That photo couldn't be prepared. Try another one.");
  return blob;
}

export function download(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
