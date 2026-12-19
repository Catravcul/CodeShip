import { existsSync, statSync } from "node:fs"; import { fileURLToPath, pathToFileURL } from "node:url"; import path from "node:path";
const R = process.env.REPO;
export async function resolve(s, c, n) {
  if (s === "vitest") return { url: new URL("./vitest.mjs", import.meta.url).href, shortCircuit: true };
  let p;
  if (s.startsWith("@modules/")) p = path.join(R, "src/modules", s.slice(9)); else if (s.startsWith("@core/")) p = path.join(R, "src/core", s.slice(6));
  else if (s.startsWith(".") && c.parentURL?.includes("/src/")) p = path.resolve(path.dirname(fileURLToPath(c.parentURL)), s);
  if (p) for (const q of [p, p + ".ts", p + "/index.ts"]) if (existsSync(q) && statSync(q).isFile()) return { url: pathToFileURL(q).href, shortCircuit: true };
  return n(s, c);
}
