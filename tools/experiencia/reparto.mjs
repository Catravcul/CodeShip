// Splits the experience journeys among the CI's parallel shards (.github/workflows/ci.yml, docs/testing.md «En el CI»).
// Usage: node tools/experiencia/reparto.mjs <trozo> <trozos>   → prints that shard's journey IDs, for `npm run experiencia -- …`.
// Longest first onto the least loaded shard, with the runner's times in duraciones-ci.json (unknown journeys: the median).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { JOURNEYS } from "./presupuestos.mjs";

/** @returns {string[][]} `n` lists of journey IDs; every journey in exactly one, none empty while there are enough. */
export function repartir(journeys, n, duraciones = {}) {
  const known = journeys.map((j) => duraciones[j.id]).filter((d) => typeof d === "number").sort((a, b) => a - b);
  const median = known.length ? known[Math.floor(known.length / 2)] : 1;
  const cost = (j) => (typeof duraciones[j.id] === "number" ? duraciones[j.id] : median);
  const shards = Array.from({ length: n }, () => ({ ids: [], load: 0 }));
  for (const j of [...journeys].sort((a, b) => cost(b) - cost(a) || a.id.localeCompare(b.id))) {
    const least = shards.reduce((m, s) => (s.load < m.load || (s.load === m.load && s.ids.length < m.ids.length) ? s : m));
    least.ids.push(j.id);
    least.load += cost(j);
  }
  return shards.map((s) => s.ids);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [i, n] = process.argv.slice(2).map(Number);
  if (!(n >= 1 && i >= 1 && i <= n)) {
    console.error("Uso: node tools/experiencia/reparto.mjs <trozo> <trozos>  (1 ≤ trozo ≤ trozos)");
    process.exit(2);
  }
  const withFiction = !!process.env.EXPERIENCIA_FICCION;
  const playable = JOURNEYS.filter((j) => withFiction || !j.fiction);
  const duraciones = JSON.parse(readFileSync(new URL("./duraciones-ci.json", import.meta.url), "utf8"));
  console.log(repartir(playable, n, duraciones)[i - 1].join(" "));
}
