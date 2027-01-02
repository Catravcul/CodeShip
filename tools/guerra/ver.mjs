/**
 * LOOK AT THE WAR'S LIGHT MODELS (public/modelos/guerra) with the war's light and material:
 *   npx vite --port 5199 &   then   node tools/guerra/ver.mjs <folder for the pictures> sab-001 bio-001 …
 * Each one from the game's camera, front, back and above, as <id>-<n>.jpg. VISTAS=<file.json> gives other looks instead:
 * { "<id>": [{ "giro": 0, "grados": 20, "w": 700, "h": 480 }, …] } (comparar.py writes it from the plates).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const [destino, ...ids] = process.argv.slice(2);
if (!destino) throw new Error("uso: node tools/guerra/ver.mjs <carpeta> <id> [<id> …]");
const TAM = { w: 560, h: 480 };
const DE_SIEMPRE = [{ giro: 20, grados: 52, ...TAM }, { giro: 25, grados: 22, ...TAM }, { giro: 205, grados: 22, ...TAM }, { giro: 0, grados: 89, ...TAM }];
const pedidas = process.env.VISTAS ? JSON.parse(readFileSync(process.env.VISTAS, "utf8")) : Object.fromEntries(ids.map((i) => [i, DE_SIEMPRE]));
mkdirSync(destino, { recursive: true });
const nav = await chromium.launch();
const p = await nav.newPage();
await p.goto(process.env.URL ?? "http://localhost:5199/", { waitUntil: "domcontentloaded" });
for (const id of ids.length ? ids : Object.keys(pedidas)) {
  const urls = await p.evaluate(async ([i, v]) => (await import("/tools/guerra/ver-pagina.ts")).ver(i, v), [id, pedidas[id]]);
  urls.forEach((u, n) => writeFileSync(`${destino}/${id}-${n}.jpg`, Buffer.from(u.split(",")[1], "base64")));
}
await nav.close();
