/**
 * LOOK AT THE POLAR BUILDINGS OF THE OPEN WORLD (public/modelos/polar), as tools/guerra/ver.mjs looks at the war's:
 *   npx vite --port 5199 &   then   VISTAS=<file.json> node tools/polar/ver.mjs <folder for the pictures>
 * VISTAS: { "<id>": [{ "giro": 0, "grados": 3, "w": 700, "h": 480, "zoom": 3, "x": 0.4, "y": -0.2 }, …] } (comparar.py writes it from the plates).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const [destino] = process.argv.slice(2);
if (!destino || !process.env.VISTAS) throw new Error("uso: VISTAS=<vistas.json> node tools/polar/ver.mjs <carpeta>");
const pedidas = JSON.parse(readFileSync(process.env.VISTAS, "utf8"));
mkdirSync(destino, { recursive: true });
const nav = await chromium.launch();
const p = await nav.newPage();
await p.goto(process.env.URL ?? "http://localhost:5199/", { waitUntil: "domcontentloaded" });
for (const id of Object.keys(pedidas)) {
  const urls = await p.evaluate(async ([i, v]) => (await import("/tools/polar/ver-pagina.ts")).ver(i, v), [id, pedidas[id]]);
  urls.forEach((u, n) => writeFileSync(`${destino}/${id}-${n}.jpg`, Buffer.from(u.split(",")[1], "base64")));
}
await nav.close();
