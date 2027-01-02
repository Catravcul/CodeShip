/**
 * LOOK AT THE FLIGHT BY IMPULSES (docs/design/vuelo-impulsos.md), from a side and at its own pace (the game without a GPU goes too slowly):
 *   npx vite --port 5199 &   then   URL=http://localhost:5199/ node tools/vuelo/ver.mjs <folder for the pictures>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const [destino] = process.argv.slice(2);
if (!destino) throw new Error("uso: node tools/vuelo/ver.mjs <carpeta>");
mkdirSync(destino, { recursive: true });
/** Still, setting off, on her way, fast, braking, to a side, up. */
const TRAMOS = [[1.9, [0, 0, 0], false], [0.25, [0, 0, -8], false], [0.8, [0, 0, -8], false], [1.1, [0, 0, -40], true], [0.3, [0, 0, 0], false], [0.7, [6, 0, 0], false], [0.6, [0, 5, 0], false]];
const nav = await chromium.launch();
const p = await nav.newPage();
p.on("pageerror", (e) => console.error(e.message));
await p.goto(process.env.URL ?? "http://localhost:5199/", { waitUntil: "domcontentloaded" });
for (const [nombre, quien, fondo] of [["cielo", "Doménica", 0x86a8d8], ["nieve", "Wendigo", 0xdfe8ee]]) {
  const urls = await p.evaluate(async ([q, t, f]) => (await import("/tools/vuelo/ver-pagina.ts")).ver(q, t, f), [quien, TRAMOS, fondo]);
  urls.forEach((u, n) => writeFileSync(`${destino}/${nombre}-${n}.jpg`, Buffer.from(u.split(",")[1], "base64")));
}
await nav.close();
