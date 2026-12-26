import assert from "node:assert"; import { isDeepStrictEqual as eq } from "node:util";
let ok = 0, mal = 0; const pre = [];
export const describe = (n, f) => { pre.push(n); f(); pre.pop(); };
export const it = (n, f) => { try { f(); ok++; } catch (e) { mal++; console.log("FALLA", n, "\n   ", e.message, (e.stack||"").split("\n").find((l) => l.includes(".test.ts"))); } };
export const test = it;
process.on("exit", (c) => { console.log("pasan", ok, "fallan", mal); if (mal || !ok) process.exitCode = c || 1; });
export function expect(v, msg) {
  const mk = (neg) => { const t = (c, d) => { if (!!c === neg) throw new Error(`${msg ?? ""}: ${JSON.stringify(v)} ${neg ? "no " : ""}${d}`); };
    return { toBe: (x) => t(Object.is(v, x), "toBe " + JSON.stringify(x)), toEqual: (x) => t(eq(v, x), "toEqual " + JSON.stringify(x)), toBeCloseTo: (x, d = 2) => t(Math.abs(v - x) < 10 ** -d / 2, "cerca de " + x), toBeLessThan: (x) => t(v < x, "< " + x), toBeGreaterThan: (x) => t(v > x, "> " + x), toBeLessThanOrEqual: (x) => t(v <= x, "<= " + x), toBeGreaterThanOrEqual: (x) => t(v >= x, ">= " + x), toBeUndefined: () => t(v === undefined, "undefined"), toBeDefined: () => t(v !== undefined, "definido"), toBeTruthy: () => t(v, "truthy"), toContain: (x) => t(v?.includes(x), "contiene " + x), toMatch: (x) => t(x.test ? x.test(v) : v.includes(x), "match " + x), toHaveLength: (x) => t(v.length === x, "largo " + x) }; };
  return { ...mk(false), not: mk(true) };
}
