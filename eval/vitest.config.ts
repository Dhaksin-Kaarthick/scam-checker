import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

const root = process.cwd().replaceAll("\\", "/");
export default defineConfig({
  resolve: { alias: { "@": `${root}/src`, "server-only": `${root}/eval/empty.ts` } },
  test: { include: ["eval/*.eval.ts"], env: loadEnv("development", root, ["SARVAM_", "SET"]), testTimeout: 180_000 },
});
