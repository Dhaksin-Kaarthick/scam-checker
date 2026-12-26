import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { services } = await import("@/lib/sarvam");

const dropped = () => new TypeError("fetch failed", { cause: { code: "ECONNRESET" } });
const answer = () => Response.json({ answers: { a: { type: "noul", noul: 0.9 } } });

beforeEach(() => {
  vi.stubEnv("SARVAM_API_KEY", "test");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("tries again when the connection drops", async () => {
  const fetch = vi.fn().mockRejectedValueOnce(dropped()).mockResolvedValueOnce(answer());
  vi.stubGlobal("fetch", fetch);
  expect(await services.decide("text", {})).toEqual({ a: { type: "noul", noul: 0.9 } });
  expect(fetch).toHaveBeenCalledTimes(2);
});
it("gives up after three dropped connections, and doesn't call it slow", async () => {
  const fetch = vi.fn().mockImplementation(async () => { throw dropped(); });
  vi.stubGlobal("fetch", fetch);
  await expect(services.decide("text", {})).rejects.toThrow("Couldn't reach Sarvam");
  expect(fetch).toHaveBeenCalledTimes(3);
});
it("doesn't repeat a request that timed out", async () => {
  const fetch = vi.fn().mockRejectedValue(new DOMException("slow", "TimeoutError"));
  vi.stubGlobal("fetch", fetch);
  await expect(services.decide("text", {})).rejects.toThrow("took too long");
  expect(fetch).toHaveBeenCalledTimes(1);
});
